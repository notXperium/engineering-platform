// Prueft ein Projektverzeichnis gegen das Referenzschema der Formatversion 2.
// Aufruf: node src/check.ts <projektordner>
// Ergebnis: Fehler (Rueckgabewert 1), Hinweise (Rueckgabewert 0), Zaehlung je Typ.

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { canonLink, canonObject, canonProject, serializeLines, serializePretty, type CanonObject } from './canonical.ts';
import {
  DEFAULT_CURRENCY,
  LINK_FIELD_ORDER,
  OBJECT_FIELD_ORDER,
  RELATIONS,
  TYPES,
  relationById,
  typeByFile,
  typeById,
  type TypeDef,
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

// No variants note (or an empty set, which is never written) means: valid for all variants.
export function variantsOverlap(a: readonly string[] | undefined, b: readonly string[] | undefined): boolean {
  if (a === undefined || a.length === 0 || b === undefined || b.length === 0) return true;
  return a.some((v) => b.includes(v));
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

// What the data types cannot say about the schema itself: every managed field exists, and
// only a whole number is shown as a size. Returns one message per mistake.
export function checkSchema(types: readonly TypeDef[]): string[] {
  const errors: string[] = [];
  for (const type of types) {
    for (const field of type.managed ?? []) {
      const known = field === 'title' || (field.startsWith('props.') && Object.hasOwn(type.props, field.slice('props.'.length)));
      if (!known) errors.push(`Typ ${type.id}: das verwaltete Feld "${field}" gibt es nicht`);
    }
    for (const [name, def] of Object.entries(type.props)) {
      if ('format' in def && (def.type !== 'integer' || def.format !== 'bytes')) errors.push(`Typ ${type.id}: props.${name} hat eine unbekannte Darstellung`);
      if (def.hidden && def.required) errors.push(`Typ ${type.id}: props.${name} ist Pflicht, aber nirgends zu sehen`);
    }
  }
  return errors;
}

// The fields that an artifact of each kind has (01-datenschema.md, section 7.9, rule 1).
const ARTIFACT_FIELDS: Readonly<Record<string, readonly string[]>> = {
  file: ['path', 'size', 'hash'],
  bundle: ['path', 'members'],
  url: ['url'],
  cloud: ['url'],
  repo: ['url'],
};

function checkArtifact(artifact: Rec): string[] {
  const props = (artifact.props as Rec) ?? {};
  const own = ARTIFACT_FIELDS[String(props.kind)];
  if (!own) return []; // an unknown kind is reported with the line
  const errors: string[] = [];
  for (const field of new Set(Object.values(ARTIFACT_FIELDS).flat())) {
    if (own.includes(field) && props[field] === undefined) errors.push(`props.${field} fehlt bei der Art ${String(props.kind)}`);
    if (!own.includes(field) && props[field] !== undefined) errors.push(`props.${field} gehoert nicht zur Art ${String(props.kind)}`);
  }
  if (typeof props.path === 'string' && !props.path.startsWith('files/')) errors.push('props.path beginnt nicht mit files/');
  if (props.hash !== undefined && !/^sha256:[0-9a-f]{64}$/.test(String(props.hash))) errors.push('props.hash hat nicht die Form sha256:…');
  if (props.url !== undefined && !/^https?:\/\/./.test(String(props.url))) errors.push('props.url ist keine Adresse mit https:// oder http://');
  if (props.kind === 'file' && artifact.title !== String(props.path).split('/').at(-1)) errors.push('title ist nicht der Dateiname');
  return errors;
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
  const currency = typeof project.currency === 'string' ? project.currency : DEFAULT_CURRENCY;
  const ctx: Context = { phases, currency };

  // 2. schema.json
  const schemaPath = join(platform, 'schema.json');
  if (!existsSync(schemaPath)) errors.push('schema.json fehlt');
  else if (readFileSync(schemaPath, 'utf8') !== '{}\n') hints.push('schema.json ist nicht leer; Inhalt wird nicht ausgewertet');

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
    const canon: CanonObject[] = [];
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
        if (type.id === 'artifact') errors.push(...checkArtifact(record).map((error) => `${where}: ${error}`));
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
    const expected = serializeLines(canon);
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
  // Links of one relation type between the same two objects, with their variant sets
  // (undefined = no variants note = valid for all variants).
  const seen = new Map<string, Array<readonly string[] | undefined>>();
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
    // A second link is a duplicate only if the variant sets overlap (01-datenschema.md, section 6).
    // Links are read in id order, so the one with the smaller id stays.
    const variants = link.variants as readonly string[] | undefined;
    const earlier = seen.get(unique) ?? [];
    if (earlier.some((other) => variantsOverlap(other, variants))) errors.push(`${where}: diese Verknuepfung gibt es doppelt (Varianten ueberschneiden sich)`);
    else seen.set(unique, [...earlier, variants]);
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

  // Knotenpunkte (interfaces with more than two ends) in graph views: the point belongs to the
  // innermost box that contains all its ends, its position is relative to that box, and it must
  // not lie on a sub-box of that box (loesungen L9). See checkJunctionLayout.
  const parentOf = new Map((byRelation.get('contains') ?? []).map(([parent, child]) => [child, parent]));
  const connectsEnds = new Map<string, string[]>();
  for (const [iface, element] of byRelation.get('connects') ?? []) connectsEnds.set(iface, [...(connectsEnds.get(iface) ?? []), element]);
  for (const o of objects.values()) {
    if (o.type !== 'view' || (o.props as Rec | undefined)?.kind !== 'graph') continue;
    const nodes = ((o.props as Rec).nodes as Record<string, NodeLayout> | undefined) ?? {};
    for (const problem of checkJunctionLayout(nodes, connectsEnds, parentOf)) errors.push(`Ansicht "${String(o.title)}": ${problem(label)}`);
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

// Rechnet Groesse und Hash der Arbeitsdateien nach und meldet jede Datei unter files/, zu der
// es kein Artefakt gibt. Getrennt von checkProject, weil ein Projekt auch ohne Dateien gueltig ist.
export function checkFiles(dir: string): string[] {
  const errors: string[] = [];
  const data = join(dir, '.platform/data/artifacts.jsonl');
  const artifacts = existsSync(data) ? readLines(data, errors, 'data/artifacts.jsonl') : [];
  const known = new Set<string>();
  for (const { key, props } of artifacts) {
    const { kind, path, size, hash } = (props as Rec) ?? {};
    if (kind !== 'file' || typeof path !== 'string') continue;
    known.add(path);
    const place = join(dir, path);
    if (!existsSync(place) || !statSync(place).isFile()) {
      errors.push(`${String(key)}: die Datei ${path} fehlt`);
      continue;
    }
    const content = readFileSync(place);
    if (content.length !== size) errors.push(`${String(key)}: ${path} hat ${content.length} Bytes, eingetragen sind ${String(size)}`);
    const actual = `sha256:${createHash('sha256').update(content).digest('hex')}`;
    if (actual !== hash) errors.push(`${String(key)}: der Hash von ${path} ist ${actual}`);
  }
  const root = join(dir, 'files');
  const entries = existsSync(root) ? readdirSync(root, { recursive: true, withFileTypes: true }) : [];
  for (const entry of entries) {
    const path = relative(dir, join(entry.parentPath, entry.name)).split(sep).join('/');
    if (!entry.isDirectory() && !known.has(path)) errors.push(`${path}: zu dieser Datei gibt es kein Artefakt`);
  }
  return errors;
}

export interface NodeLayout {
  x: number;
  y: number;
  w?: number;
  h?: number;
  collapsed?: boolean;
}

// Assumed sizes for boxes without a stored size: the values of spike 1
// (docs/design/festlegungen.md, V51). Real values come with AP10 (D10).
export const ASSUMED_BOX = { w: 180, h: 64 };
export const ASSUMED_COLLAPSED_BOX = { w: 200, h: 72 };
export const ASSUMED_PADDING = 16;

// Returns one message per Knotenpunkt that lies on a sub-box of its box.
export function checkJunctionLayout(
  nodes: Readonly<Record<string, NodeLayout>>,
  ends: ReadonlyMap<string, readonly string[]>,
  parentOf: ReadonlyMap<string, string>,
): Array<(label: (id: string) => string) => string> {
  const problems: Array<(label: (id: string) => string) => string> = [];
  const childrenOf = new Map<string, string[]>();
  for (const [child, parent] of parentOf) childrenOf.set(parent, [...(childrenOf.get(parent) ?? []), child]);
  const ancestors = (id: string): string[] => {
    const chain: string[] = [];
    for (let p = parentOf.get(id); p !== undefined && !chain.includes(p); p = parentOf.get(p)) chain.push(p);
    return chain;
  };
  // Size of a box as drawn: the stored size, else large enough for its placed sub-boxes, else assumed.
  const sizeOf = (id: string): { w: number; h: number } => {
    const node = nodes[id];
    if (node?.collapsed) return { w: node.w ?? ASSUMED_COLLAPSED_BOX.w, h: node.h ?? ASSUMED_COLLAPSED_BOX.h };
    let w = ASSUMED_BOX.w;
    let h = ASSUMED_BOX.h;
    for (const child of childrenOf.get(id) ?? []) {
      const c = nodes[child];
      if (!c) continue;
      const size = sizeOf(child);
      w = Math.max(w, c.x + size.w + ASSUMED_PADDING);
      h = Math.max(h, c.y + size.h + ASSUMED_PADDING);
    }
    return { w: Math.max(w, node?.w ?? 0), h: Math.max(h, node?.h ?? 0) };
  };
  for (const [iface, elements] of ends) {
    const point = nodes[iface];
    if (!point || new Set(elements).size <= 2) continue;
    // Innermost box that contains all ends: the deepest common ancestor of the ends.
    const chains = elements.map(ancestors);
    const box = chains[0]!.find((candidate) => chains.every((chain) => chain.includes(candidate)));
    if (box === undefined) continue; // no common box: the point lies on the canvas
    for (const child of childrenOf.get(box) ?? []) {
      const c = nodes[child];
      if (!c) continue; // not placed yet: arranged automatically
      const size = sizeOf(child);
      if (point.x >= c.x && point.x <= c.x + size.w && point.y >= c.y && point.y <= c.y + size.h) {
        problems.push(
          (label) =>
            `Knotenpunkt von ${label(iface)} bei (${point.x}, ${point.y}) liegt auf dem Unterkasten ${label(child)} ` +
            `(${c.x} bis ${c.x + size.w}, ${c.y} bis ${c.y + size.h}) seines Kastens ${label(box)}`,
        );
      }
    }
  }
  return problems;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = process.argv[2];
  if (!dir) {
    console.error('Aufruf: node src/check.ts <projektordner>');
    process.exit(2);
  }
  const report = checkProject(dir);
  report.errors.push(...checkFiles(dir));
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
