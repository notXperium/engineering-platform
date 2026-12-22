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

/** The project with the tricky cases of notation and model. */
export function loadEdgeCases(): ProjectFiles {
  return loadProjectFiles(edgeCasesFolder);
}

/** Names of the damaged projects in fixtures/broken. */
export function brokenProjectNames(): readonly string[] {
  return readdirSync(brokenFolder).sort();
}

export function loadBrokenProject(name: string): ProjectFiles {
  return loadProjectFiles(path.join(brokenFolder, name));
}
