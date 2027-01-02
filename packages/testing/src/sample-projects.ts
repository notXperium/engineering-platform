import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { ProjectFiles } from '@platform/core/model';

const fixtures = path.join(import.meta.dirname, '../fixtures');

/** Folders of whole projects, each with a folder ".platform". */
export const sampleProjectFolder = path.join(
  import.meta.dirname,
  '../../../docs/handmodell/projekt',
);
export const edgeCasesFolder = path.join(fixtures, 'edge-cases');
const brokenFolder = path.join(fixtures, 'broken');

/** The files of a project, the way the core gets them. */
export function loadProjectFiles(folder: string): ProjectFiles {
  const root = path.join(folder, '.platform');
  const names = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(root, path.join(entry.parentPath, entry.name)));
  return Object.fromEntries(
    names.map((name) => [
      name.split(path.sep).join('/'),
      readFileSync(path.join(root, name), 'utf8'),
    ]),
  );
}

/** The sample project "Tangara" (docs/handmodell/README.md). */
export function loadSampleProject(): ProjectFiles {
  return loadProjectFiles(sampleProjectFolder);
}

/** Its files of the user, by their paths: "files/mechanical/case-front.step". */
export function loadSampleFiles(): ReadonlyMap<string, Buffer> {
  const entries = readdirSync(path.join(sampleProjectFolder, 'files'), {
    recursive: true,
    withFileTypes: true,
  });
  return new Map(
    entries
      .filter((entry) => entry.isFile())
      .map((entry) => path.join(entry.parentPath, entry.name))
      .map((place): [string, Buffer] => [
        path.relative(sampleProjectFolder, place).split(path.sep).join('/'),
        readFileSync(place),
      ])
      .sort(([a], [b]) => (a < b ? -1 : 1)),
  );
}

/** The same as it was before it had files and web links: without them and what links to them. */
export function loadSampleWithoutFiles(): ProjectFiles {
  const all = Object.entries(loadSampleProject());
  const files = Object.fromEntries(all.filter(([name]) => name !== 'data/artifacts.jsonl'));
  const links = (files['data/links.jsonl'] ?? '').split('\n');
  const withoutCounter = (files['project.json'] ?? '').replace(/^ *"FILE": \d+,\n/m, '');
  return {
    ...files,
    'project.json': withoutCounter,
    'data/links.jsonl': links.filter((line) => !line.includes('"type":"has-file"')).join('\n'),
  };
}

/** The project with the tricky cases of notation and model. */
export function loadEdgeCases(): ProjectFiles {
  return loadProjectFiles(edgeCasesFolder);
}

/** The projects that there are in the folder of a migration, before and after it. */
export type MigratedProject = 'sample-project' | 'edge-cases';

/**
 * Files as they were written in one version of the format, and as they have to
 * be in the next one: fixtures/migrations/<from>-<to>/. They never change.
 */
export function loadMigration(
  from: number,
  name: MigratedProject,
): { readonly before: ProjectFiles; readonly after: ProjectFiles } {
  const folder = path.join(fixtures, 'migrations', `${String(from)}-${String(from + 1)}`, name);
  return {
    before: loadProjectFiles(path.join(folder, 'before')),
    after: loadProjectFiles(path.join(folder, 'after')),
  };
}

/** Names of the damaged projects in fixtures/broken. */
export function brokenProjectNames(): readonly string[] {
  return readdirSync(brokenFolder).sort();
}

export function loadBrokenProject(name: string): ProjectFiles {
  return loadProjectFiles(path.join(brokenFolder, name));
}
