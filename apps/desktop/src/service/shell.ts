import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { ModelFile, Shell } from '@platform/host';
import type { MainProcess } from './main-process.ts';
import { pack } from './pack.ts';

const MODEL_FOLDER = '.platform';
/** Belongs to this computer only and leaves it never (01-datenschema.md, section 10). */
const LOCAL_FOLDER = 'local';

export interface ShellOptions {
  readonly mainProcess: Pick<MainProcess, 'ask'>;
  /** What the dialog proposes, without an ending. */
  readonly diagnosticsName: string;
  readonly now: () => Date;
}

/** What the service needs of the system: some of it is done here, some in the main process. */
export function createShell({ mainProcess, diagnosticsName, now }: ShellOptions): Shell {
  return {
    async moveToTrash(folder) {
      await mainProcess.ask({ name: 'trash', path: folder });
    },
    async reveal(folder, file) {
      const target = file === undefined ? folder : path.join(folder, ...file.split('/'));
      await mainProcess.ask({ name: 'reveal', path: target });
    },
    modelFiles: (folder) => modelFiles(path.join(folder, MODEL_FOLDER)),
    async saveDiagnostics(collect) {
      const time = now();
      const day = time.toISOString().slice(0, 'yyyy-mm-dd'.length);
      const fileName = `${diagnosticsName}-${day}.zip`;
      const { path: place } = await mainProcess.ask({ name: 'choose-place', fileName });
      if (place === undefined) return false;
      await writeFile(place, pack(await collect(), time));
      return true;
    },
  };
}

/** Only files, no links to somewhere else. */
async function modelFiles(root: string, above = ''): Promise<readonly ModelFile[]> {
  const entries = await readdir(path.join(root, above), { withFileTypes: true });
  const found = entries.map(async (entry): Promise<readonly ModelFile[]> => {
    const name = above + entry.name;
    if (name === LOCAL_FOLDER) return [];
    if (entry.isDirectory()) return modelFiles(root, `${name}/`);
    return entry.isFile() ? [{ name, read: () => readFile(path.join(root, name)) }] : [];
  });
  return (await Promise.all(found)).flat();
}
