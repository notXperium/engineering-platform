import path from 'node:path';

/** Only the files of the application itself; no inline scripts, no network. */
export const contentPolicy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "worker-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

/** The file behind an address, or undefined if it lies outside the folder. */
export function resolvePage(folder: string, address: string): string | undefined {
  let pathname: string;
  try {
    pathname = decodeURIComponent(new URL(address).pathname);
  } catch {
    return undefined;
  }
  if (pathname.includes('\0')) return undefined;
  const file = path.join(folder, pathname);
  return file.startsWith(folder + path.sep) ? file : undefined;
}

/** Addresses the main process may hand to the browser of the user. */
export function isExternalAddress(address: string): boolean {
  return URL.canParse(address) && ['https:', 'http:'].includes(new URL(address).protocol);
}
