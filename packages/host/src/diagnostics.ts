// What goes into the diagnostics file (04-code-aufbau.md, section 8). The user
// gives it to whoever looks for a mistake: the log, the versions and, only if
// the user has said so, the files of the open project.

import { FORMAT_VERSION } from '@platform/core/model';
import { PROTOCOL_VERSION, type AppInfo } from '@platform/protocol';
import type { HostOptions, PackedFile } from './surroundings.ts';

export function appInfo({ appVersion, os }: Pick<HostOptions, 'appVersion' | 'os'>): AppInfo {
  return { appVersion, formatVersion: FORMAT_VERSION, protocolVersion: PROTOCOL_VERSION, os };
}

/** `projectFolder` only if the content of the project is to be in the file. */
export async function collectDiagnostics(
  { log, shell, ...options }: HostOptions,
  projectFolder: string | undefined,
): Promise<readonly PackedFile[]> {
  const versions = `${JSON.stringify(appInfo(options), null, 2)}\n`;
  const files: PackedFile[] = [{ name: 'versions.json', content: encode(versions) }];
  for (const { name, content } of await log.read()) files.push({ name: `log/${name}`, content });
  if (projectFolder === undefined) return files;
  for (const file of await shell.modelFiles(projectFolder)) {
    // Never anything that belongs to this computer only, whatever the access gives.
    if (/^local(\/|$)/i.test(file.name)) continue;
    files.push({ name: `project/.platform/${file.name}`, content: await file.read() });
  }
  return files;
}

function encode(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}
