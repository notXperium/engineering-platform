// Prueft ein Projektverzeichnis gegen das Referenzschema der Formatversion 1.
// Aufruf: node src/check.ts <projektordner>
// Ergebnis: Fehler (Rueckgabewert 1), Hinweise (Rueckgabewert 0), Zaehlung je Typ.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { canonLink, canonObject, canonProject, serializeLines, serializePretty } from './canonical.ts';
import {
  LINK_FIELD_ORDER,
  OBJECT_FIELD_ORDER,
  RELATIONS,
  TYPES,
  relationById,
  typeByFile,
  typeById,
} from './schema.ts';
import { linkSchema, objectSchema, projectSchema, type Context } from './validate.ts';

type Rec = Record<string, unknown>;

export interface Report {
  errors: string[];
  hints: string[];
  counts: Record<string, number>;
}

function formatIssues(error: { issues: Array<{ path: PropertyKey[]; message: string }> }): string {
  return error.issues.map((i) => `${i.path.map(String).join('.') || '(Zeile)'}: ${i.message}`).join('; ');
}

function readLines(path: string, errors: string[], name: string): Rec[] {
  const raw = readFileSync(path, 'utf8');
  const records: Rec[] = [];
  raw.split('\n').forEach((line, index) => {
    if (line.trim() === '') return;
    try {
      const value = JSON.parse(line) as unknown;
      if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error('kein Objekt');
      records.push(value as Rec);
    } catch (cause) {
      errors.push(`${name} Zeile ${index + 1}: kein gueltiges JSON-Objekt (${String(cause)})`);
    }
  });
  return records;
}

function findCycle(edges: Array<[string, string]>): string[] | undefined {
  const next = new Map<string, string[]>();
  for (const [from, to] of edges) next.set(from, [...(next.get(from) ?? []), to]);
  const state = new Map<string, 1 | 2>();
  const stack: string[] = [];
  const visit = (node: string): string[] | undefined => {
    state.set(node, 1);
    stack.push(node);
    for (const to of next.get(node) ?? []) {
      if (state.get(to) === 1) return [...stack.slice(stack.indexOf(to)), to];
      if (state.get(to) === undefined) {
        const found = visit(to);
        if (found) return found;
      }
    }
    stack.pop();
    state.set(node, 2);
    return undefined;
  };
  for (const node of next.keys()) {
    if (state.get(node) === undefined) {
      const found = visit(node);
      if (found) return found;
    }
  }
  return undefined;
}

export function checkProject(dir: string): Report {
  const errors: string[] = [];
  const hints: string[] = [];
  const counts: Record<string, number> = {};
  const platform = join(dir, '.platform');

  // 1. project.json
  const projectPath = join(platform, 'project.json');
  if (!existsSync(projectPath)) return { errors: [`${projectPath} fehlt`], hints, counts };
  const projectRaw = readFileSync(projectPath, 'utf8');
  const project = JSON.parse(projectRaw) as Rec;
  const parsedProject = projectSchema.safeParse(project);
  if (!parsedProject.success) errors.push(`project.json: ${formatIssues(parsedProject.error)}`);
  if (serializePretty(canonProject(project)) !== projectRaw) errors.push('project.json: nicht in deterministischer Schreibweise');
  const phases = new Set(((project.phases as Array<{ id: string }>) ?? []).map((p) => p.id));
  const ctx: Context = { phases };

  // 2. schema.json
  const schemaPath = join(platform, 'schema.json');
  if (!existsSync(schemaPath)) errors.push('schema.json fehlt');
  else if (readFileSync(schemaPath, 'utf8') !== '{}\n') hints.push('schema.json ist nicht leer; Inhalt wird in Formatversion 1 nicht ausgewertet');

  // 3. Datendateien
  const dataDir = join(platform, 'data');
  const objects = new Map<string, Rec>();
  const links: Rec[] = [];
  const allIds = new Set<string>();
  const files = existsSync(dataDir) ? readdirSync(dataDir).sort() : [];
  for (const file of files) {
    const name = file.replace(/\.jsonl$/, '');
    const path = join(dataDir, file);
    if (!file.endsWith('.jsonl') || (name !== 'links' && !typeByFile.has(name))) {
      errors.push(`data/${file}: unbekannte Datendatei`);
      continue;
    }
    const raw = readFileSync(path, 'utf8');
    if (raw.length === 0) errors.push(`data/${file}: leere Datei (eine leere Datei wird geloescht)`);
    const records = readLines(path, errors, `data/${file}`);
    const canon: Rec[] = [];
    for (const record of records) {
      const where = `data/${file} ${String(record.key ?? record.id)}`;
      const recordId = String(record.id);
      if (allIds.has(recordId)) errors.push(`${where}: id kommt doppelt vor`);
      allIds.add(recordId);
      if (name === 'links') {
        const relation = relationById.get(String(record.type));
        if (!relation) {
          errors.push(`${where}: unbekannter Beziehungstyp "${String(record.type)}"`);
          continue;
        }
        const result = linkSchema(relation, ctx).safeParse(record);
        if (!result.success) errors.push(`${where}: ${formatIssues(result.error)}`);
        for (const key of Object.keys(record)) {
          if (!(LINK_FIELD_ORDER as readonly string[]).includes(key)) hints.push(`${where}: unbekanntes Feld "${key}" bleibt erhalten`);
        }
        for (const key of Object.keys((record.props as Rec) ?? {})) {
          if (!(key in relation.props)) hints.push(`${where}: unbekannte Eigenschaft "${key}" bleibt erhalten`);
        }
        links.push(record);
        canon.push(canonLink(record));
      } else {
        const type = typeByFile.get(name)!;
        const result = objectSchema(type, ctx).safeParse(record);
        if (!result.success) errors.push(`${where}: ${formatIssues(result.error)}`);
        for (const key of Object.keys(record)) {
          if (!(OBJECT_FIELD_ORDER as readonly string[]).includes(key)) hints.push(`${where}: unbekanntes Feld "${key}" bleibt erhalten`);
        }
        for (const key of Object.keys((record.props as Rec) ?? {})) {
          if (!(key in type.props)) hints.push(`${where}: unbekannte Eigenschaft "${key}" bleibt erhalten`);
        }
        objects.set(recordId, record);
        canon.push(canonObject(record));
      }
    }
    counts[name] = records.length;
    // Deterministische Schreibweise: Lesen und Schreiben ergibt dieselben Bytes.
    const expected = serializeLines(canon as never);
    if (expected !== raw) {
      const a = expected.split('\n');
      const b = raw.split('\n');
      const line = a.findIndex((l, i) => l !== b[i]);
      errors.push(`data/${file}: nicht in deterministischer Schreibweise (erste Abweichung in Zeile ${line + 1})`);
    }
  }

  // 4. Zusammenhang des Modells
  const typeOf = (objectId: unknown): string | undefined => objects.get(String(objectId))?.type as string | undefined;
  const label = (objectId: unknown): string => {
    const o = objects.get(String(objectId));
    return o ? String(o.key ?? o.title) : String(objectId);
  };

  if (typeOf(project.root) !== 'element') errors.push('project.json: root zeigt nicht auf ein Element');
  if (links.some((l) => l.type === 'contains' && l.target === project.root)) errors.push('Das Wurzelelement hat ein uebergeordnetes Element');

  // Kuerzel eindeutig und vom Zaehler gedeckt
  const keys = new Map<string, string>();
  const counters = (project.counters as Record<string, number>) ?? {};
  for (const o of objects.values()) {
    if (typeof o.key !== 'string') continue;
    if (keys.has(o.key)) errors.push(`Kuerzel ${o.key} ist doppelt vergeben`);
    keys.set(o.key, String(o.id));
    const [prefix, number] = o.key.split('-');
    if ((counters[prefix!] ?? 0) < Number(number)) errors.push(`counters.${prefix} ist kleiner als das Kuerzel ${o.key}`);
  }

  // Varianten-Vermerke
  const checkVariants = (record: Rec, where: string): void => {
    for (const v of (record.variants as string[]) ?? []) {
      if (typeOf(v) !== 'variant') errors.push(`${where}: variants nennt ${v}, das ist keine Variante`);
    }
  };
  for (const o of objects.values()) checkVariants(o, label(o.id));

  // Verweise in Eigenschaften
  for (const o of objects.values()) {
    const props = (o.props as Rec) ?? {};
    if (o.type === 'view') {
      if (props.scope !== undefined && typeOf(props.scope) !== 'element') errors.push(`Ansicht "${String(o.title)}": scope zeigt nicht auf ein Element`);
      for (const nodeId of Object.keys((props.nodes as Rec) ?? {})) {
        if (!objects.has(nodeId)) errors.push(`Ansicht "${String(o.title)}": Knotenlage fuer unbekanntes Objekt ${nodeId}`);
      }
      if (props.kind === 'table' && !typeById.has(String(props.target))) errors.push(`Ansicht "${String(o.title)}": target fehlt oder ist kein Typ`);
      for (const relation of (props.relations as string[]) ?? []) {
        if (!relationById.has(relation)) errors.push(`Ansicht "${String(o.title)}": unbekannter Beziehungstyp ${relation}`);
      }
    }
  }

  // Verknuepfungen
  const seen = new Set<string>();
  const incoming = new Map<string, number>();
  const byRelation = new Map<string, Array<[string, string]>>();
  const ends = new Map<string, number>();
  for (const link of links) {
    const relation = relationById.get(String(link.type));
    if (!relation) continue;
    const where = `Verknuepfung ${String(link.type)} ${label(link.source)} -> ${label(link.target)}`;
    const sourceType = typeOf(link.source);
    const targetType = typeOf(link.target);
    if (!sourceType) errors.push(`${where}: source gibt es nicht`);
    if (!targetType) errors.push(`${where}: target gibt es nicht`);
    if (!sourceType || !targetType) continue;
    if (link.source === link.target) errors.push(`${where}: source und target sind gleich`);
    const allowed = (side: readonly string[] | 'any' | 'all', type: string): boolean =>
      side === 'all'
        ? typeById.has(type)
        : side === 'any'
          ? typeById.get(type)?.linkable === true
          : side.includes(type);
    if (!allowed(relation.from, sourceType)) errors.push(`${where}: ${sourceType} ist als Ausgang nicht erlaubt`);
    if (!allowed(relation.to, targetType)) errors.push(`${where}: ${targetType} ist als Ziel nicht erlaubt`);
    const pair = relation.symmetric ? [String(link.source), String(link.target)].sort().join('|') : `${String(link.source)}|${String(link.target)}`;
    const unique = `${relation.id}|${pair}`;
    if (seen.has(unique)) errors.push(`${where}: diese Verknuepfung gibt es doppelt`);
    seen.add(unique);
    const inKey = `${relation.id}|${String(link.target)}`;
    incoming.set(inKey, (incoming.get(inKey) ?? 0) + 1);
    if (relation.maxIn !== undefined && incoming.get(inKey)! > relation.maxIn) errors.push(`${where}: Ziel hat mehr als ${relation.maxIn} eingehende Verknuepfung(en) dieses Typs`);
    byRelation.set(relation.id, [...(byRelation.get(relation.id) ?? []), [String(link.source), String(link.target)]]);
    if (relation.id === 'connects') ends.set(String(link.source), (ends.get(String(link.source)) ?? 0) + 1);
    checkVariants(link, where);
  }
  for (const relation of RELATIONS) {
    if (!relation.acyclic) continue;
    const cycle = findCycle(byRelation.get(relation.id) ?? []);
    if (cycle) errors.push(`Kreis in ${relation.id}: ${cycle.map(label).join(' -> ')}`);
  }

  // Hinweise (kein Fehler: der Titel ist das einzige Pflichtfeld)
  const hasParent = new Set((byRelation.get('contains') ?? []).map(([, child]) => child));
  for (const o of objects.values()) {
    if (o.type === 'element' && o.id !== project.root && !hasParent.has(String(o.id))) hints.push(`${label(o.id)} "${String(o.title)}": noch nicht eingeordnet`);
    if (o.type === 'interface' && (ends.get(String(o.id)) ?? 0) < 2) hints.push(`${label(o.id)} "${String(o.title)}": Interface hat weniger als zwei Enden`);
  }
  const multiEnd = [...objects.values()].filter((o) => o.type === 'interface' && (ends.get(String(o.id)) ?? 0) > 2);
  counts['interfaces mit mehr als zwei Enden'] = multiEnd.length;
  for (const type of TYPES) counts[type.file] ??= 0;
  counts.links ??= 0;
  return { errors, hints, counts };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = process.argv[2];
  if (!dir) {
    console.error('Aufruf: node src/check.ts <projektordner>');
    process.exit(2);
  }
  const report = checkProject(dir);
  console.log('Zaehlung:');
  for (const [name, count] of Object.entries(report.counts).sort()) console.log(`  ${name}: ${count}`);
  if (report.hints.length > 0) {
    console.log(`\nHinweise (${report.hints.length}):`);
    for (const hint of report.hints) console.log(`  - ${hint}`);
  }
  if (report.errors.length > 0) {
    console.log(`\nFehler (${report.errors.length}):`);
    for (const error of report.errors) console.log(`  - ${error}`);
    process.exit(1);
  }
  console.log('\nErgebnis: gueltig, in deterministischer Schreibweise.');
}
