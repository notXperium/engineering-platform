// The comparison for everything that is drawn. It has a window of its own, and a
// window beside that of the application must not change what is measured there.

import type { ElectronApplication } from 'playwright';
import { openBoard, speedOf } from './computer-speed.ts';
import { describeSpeed, isAtGitHub } from './time-limits.ts';

export interface DrawingComparison {
  /** Milliseconds from one picture to the next, now. At GitHub nothing. */
  readonly draw: () => Promise<readonly number[]>;
  readonly close: () => Promise<void>;
}

/** Whether a window of the comparison is on the screen. Never while something is measured. */
export const isComparisonSeen = (app: ElectronApplication): Promise<boolean> =>
  app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows().some(
      (window) => window.webContents.getURL() === 'about:blank' && window.isVisible(),
    ),
  );

/**
 * For the graph and the table. At GitHub the limits are fixed and the comparison
 * decides nothing. There it comes only when everything is measured, and its window
 * does not exist before. (service-speed.test.ts opens its window before it
 * measures, at GitHub as well; while it measures, the window is hidden.)
 */
export async function compareDrawing(app: ElectronApplication): Promise<DrawingComparison> {
  if (!isAtGitHub()) return openBoard(app);
  return {
    draw: () => Promise.resolve([]),
    close: async () => {
      const board = await openBoard(app);
      console.log(describeSpeed(speedOf('drawing', await board.draw())));
      await board.close();
    },
  };
}
