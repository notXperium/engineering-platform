import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Shell } from '@platform/host';
import { ownFiles } from '@platform/store';
import type { MainProcess } from './main-process.ts';
import { pack } from './pack.ts';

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
    modelFiles: (folder) => ownFiles(folder),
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
