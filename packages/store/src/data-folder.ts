import path from 'node:path';

export interface Computer {
  /** As in process.platform. */
  readonly platform: string;
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly home: string;
}

/** Where the application keeps its projects if the user says nothing else (06-speicher.md, section 1). */
export function dataFolder({ platform, env, home }: Computer, appName: string): string {
  switch (platform) {
    case 'darwin':
      return path.posix.join(home, 'Library/Application Support', appName);
    case 'win32':
      return path.win32.join(
        env['LOCALAPPDATA'] ?? path.win32.join(home, 'AppData/Local'),
        appName,
      );
    default:
      return path.posix.join(home, '.local/share', appName);
  }
}
