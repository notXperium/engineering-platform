// Erzeugt docs/handmodell/projekt/ aus der Quelle in tangara.ts.
// Kennungen sind echte ULIDs, aber aus festen Startwerten erzeugt, damit ein
// erneuter Lauf dieselben Dateien ergibt. Aufruf: node src/build.ts

import { createHash } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonLink, canonObject, canonProject, serializeLines, serializePretty, type CanonObject } from './canonical.ts';
import { DEFAULT_PHASES, FORMAT_VERSION, typeById } from './schema.ts';
import { files } from './files.ts';
import { artifactLinks, artifacts, links, objects, project, type Lnk, type Obj } from './tangara.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '../../../docs/handmodell/projekt');
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

// Kleiner Zufallsgenerator mit festem Startwert (mulberry32).
let seed = 0x7a6c1d35;
function random(): number {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

let clock = Date.parse('2026-12-19T21:00:00.000Z');
function ulid(stepMs: number): string {
  clock += stepMs;
  let time = clock;
  let head = '';
  for (let i = 0; i < 10; i++) {
    head = CROCKFORD[time % 32] + head;
    time = Math.floor(time / 32);
  }
  let tail = '';
  for (let i = 0; i < 16; i++) tail += CROCKFORD[Math.floor(random() * 32)];
  return head + tail;
}

const projectId = ulid(0);
const ids = new Map<string, string>();
const counters: Record<string, number> = {};
const byFile = new Map<string, CanonObject[]>();
const resolve = (name: string): string => {
  const id = ids.get(name);
  if (!id) throw new Error(`unbekannter Name: ${name}`);
  return id;
};

function addObject(o: Obj): void {
  const type = typeById.get(o.type);
  if (!type) throw new Error(`unbekannter Typ: ${o.type}`);
  let key: string | undefined;
  if (type.keyPrefix) {
    counters[type.keyPrefix] = (counters[type.keyPrefix] ?? 0) + 1;
    key = `${type.keyPrefix}-${String(counters[type.keyPrefix]).padStart(3, '0')}`;
  }
  const props = { ...(o.props ?? {}) } as Record<string, unknown>;
  if (o.type === 'view' && props.nodes) {
    props.nodes = Object.fromEntries(Object.entries(props.nodes as Record<string, unknown>).map(([name, pos]) => [resolve(name), pos]));
  }
  const record = canonObject({
    id: resolve(o.name),
    type: o.type,
    key,
    title: o.title,
    status: o.status,
    variants: o.variants?.map(resolve),
    props,
    description: o.description,
  });
  byFile.set(type.file, [...(byFile.get(type.file) ?? []), record]);
}

for (const o of objects) ids.set(o.name, ulid(41_000 + Math.floor(random() * 20_000)));
for (const o of objects) addObject(o);

const linkRecord = (l: Lnk): CanonObject =>
  canonLink({
    id: ulid(900 + Math.floor(random() * 4_000)),
    type: l.type,
    source: resolve(l.source),
    target: resolve(l.target),
    variants: l.variants?.map(resolve),
    props: l.props,
  });
const linkRecords = links.map(linkRecord);

// Die Dateien kamen mit v0.1b dazu, hinter allem anderen: So behaelt jede Zeile davor ihre Kennung.
for (const artifact of artifacts) ids.set(artifact.name, ulid(41_000 + Math.floor(random() * 20_000)));
for (const artifact of artifacts) {
  if ('url' in artifact) {
    addObject({ name: artifact.name, type: 'artifact', title: artifact.title, props: { kind: 'url', url: artifact.url } });
    continue;
  }
  const { name, path } = artifact;
  const content = files.get(path);
  if (!content) throw new Error(`Datei ohne Inhalt: ${path}`);
  const hash = `sha256:${createHash('sha256').update(content).digest('hex')}`;
  addObject({ name, type: 'artifact', title: path.split('/').at(-1)!, props: { hash, kind: 'file', path, size: content.length } });
}
linkRecords.push(...artifactLinks.map(linkRecord));
byFile.set('links', linkRecords);

rmSync(outDir, { recursive: true, force: true });
mkdirSync(join(outDir, '.platform/data'), { recursive: true });
writeFileSync(
  join(outDir, '.platform/project.json'),
  serializePretty(
    canonProject({
      formatVersion: FORMAT_VERSION,
      id: projectId,
      title: project.title,
      description: project.description,
      root: resolve(project.root),
      phases: DEFAULT_PHASES.map((p) => ({ ...p })),
      counters,
    }),
  ),
);
writeFileSync(join(outDir, '.platform/schema.json'), '{}\n');
for (const [file, records] of byFile) {
  writeFileSync(join(outDir, `.platform/data/${file}.jsonl`), serializeLines(records));
}
for (const [path, content] of files) {
  mkdirSync(dirname(join(outDir, path)), { recursive: true });
  writeFileSync(join(outDir, path), content);
}
const total = [...byFile.entries()].filter(([f]) => f !== 'links').reduce((n, [, r]) => n + r.length, 0);
console.log(`Geschrieben: ${total} Objekte, ${linkRecords.length} Verknuepfungen, ${files.size} Dateien nach ${outDir}`);
