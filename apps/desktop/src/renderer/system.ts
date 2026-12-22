import type { System } from '@platform/texts';

/** Linux behaves like Windows. `platform` is that of the navigator: "MacIntel", "Win32". */
export function currentSystem(platform: string): System {
  return platform.startsWith('Mac') ? 'mac' : 'windows';
}
