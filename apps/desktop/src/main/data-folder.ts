import path from 'node:path';

export interface Surroundings {
  readonly platform: typeof process.platform;
  readonly home: string;
  readonly environment: Readonly<Record<string, string | undefined>>;
  readonly appName: string;
  /**
   * Folder that a test has set for everything the application keeps. Without
   * it, a test would write into the data of the user.
   */
  readonly instead?: string | undefined;
}

/** The folder for all data of the application (06-speicher.md, section 1). */
export function dataFolder(surroundings: Surroundings): string {
  const { platform, home, environment, appName, instead } = surroundings;
  if (instead !== undefined) return instead;
  if (platform === 'darwin') return path.join(home, 'Library/Application Support', appName);
  if (platform === 'win32') {
    return path.join(environment['LOCALAPPDATA'] ?? path.join(home, 'AppData/Local'), appName);
  }
  return path.join(home, '.local/share', appName);
}
