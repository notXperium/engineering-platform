import path from 'node:path';
import { app, BrowserWindow, dialog, shell } from 'electron';
import type { SystemTask } from '../shared/connect-message.ts';

/** Does for the service what only the main process can do. Rejects if the system refuses. */
export async function doSystemTask(task: SystemTask): Promise<{ readonly path?: string }> {
  switch (task.name) {
    case 'trash':
      await shell.trashItem(task.path);
      return {};
    case 'reveal':
      shell.showItemInFolder(task.path);
      return {};
    case 'choose-place': {
      const options = {
        defaultPath: path.join(app.getPath('documents'), task.fileName),
        filters: [{ name: 'ZIP', extensions: ['zip'] }],
      };
      const window = BrowserWindow.getFocusedWindow() ?? BrowserWindow.getAllWindows()[0];
      const { canceled, filePath } = await (window
        ? dialog.showSaveDialog(window, options)
        : dialog.showSaveDialog(options));
      return canceled || !filePath ? {} : { path: filePath };
    }
  }
}
