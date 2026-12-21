import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import path from 'node:path';

export const root = path.resolve(import.meta.dirname, '../..');

export interface RepositoryCopy {
  readonly folder: string;
  remove(): void;
}

/**
 * A second working directory with the code and settings of this one, in which a
 * test may break rules. Its packages see each other, not the originals.
 */
export function copyRepository(): RepositoryCopy {
  mkdirSync(path.join(root, 'out'), { recursive: true });
  const folder = mkdtempSync(path.join(root, 'out', 'copy-'));
  const files = execFileSync(
    'git',
    [
      'ls-files',
      '-z',
      '--cached',
      '--others',
      '--exclude-standard',
      '--',
      '.',
      ':!docs',
      ':!.claude',
    ],
    { cwd: root, encoding: 'utf8' },
  );
  for (const file of files.split('\0')) {
    const source = path.join(root, file);
    if (file && existsSync(source)) cpSync(source, path.join(folder, file));
  }

  const manifests = files
    .split('\0')
    .filter((file) => /^(apps|packages|tools)\/.*package\.json$/.test(file));
  const packages = new Map(
    manifests.map((file) => [nameIn(path.join(root, file)), path.dirname(path.join(folder, file))]),
  );
  for (const manifest of manifests) linkModules(path.dirname(manifest), folder, packages);
  linkFolder(path.join(root, 'node_modules'), path.join(folder, 'node_modules'));
  return {
    folder,
    remove: () => {
      rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}

/** Rebuilds the node_modules of one package with links into the copy. */
function linkModules(directory: string, folder: string, packages: Map<string, string>): void {
  const source = path.join(root, directory, 'node_modules');
  if (!existsSync(source)) return;
  const names = readdirSync(source)
    .filter((name) => !name.startsWith('.'))
    .flatMap((name) =>
      name.startsWith('@')
        ? readdirSync(path.join(source, name)).map((inner) => `${name}/${inner}`)
        : [name],
    );
  for (const name of names) {
    const target = packages.get(name) ?? realpathSync(path.join(source, name));
    linkFolder(target, path.join(folder, directory, 'node_modules', name));
  }
}

export function linkFolder(target: string, place: string): void {
  mkdirSync(path.dirname(place), { recursive: true });
  // A junction needs no special rights on Windows; other systems ignore the type.
  symlinkSync(target, place, 'junction');
}

/** The name of the package with this package.json. */
export function nameIn(manifest: string): string {
  return (JSON.parse(readFileSync(manifest, 'utf8')) as { name: string }).name;
}
