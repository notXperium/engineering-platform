import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { net, protocol } from 'electron';
import type { Session } from 'electron';
import { contentPolicy, resolvePage } from './page-address.ts';

const scheme = 'app';

/** Where the window finds its pages. An own scheme gives them a real origin. */
export const pageOrigin = `${scheme}://window`;

/** Must run before Electron is ready. */
export function registerPageScheme(): void {
  protocol.registerSchemesAsPrivileged([
    { scheme, privileges: { standard: true, secure: true, supportFetchAPI: true } },
  ]);
}

/** Serves the built pages to the window, and nothing outside their folder. */
export function servePages(session: Session): void {
  const folder = path.join(import.meta.dirname, '../renderer');
  session.protocol.handle(scheme, async (request) => {
    const file = resolvePage(folder, request.url);
    if (file === undefined) return new Response(null, { status: 404 });
    const { status, body, headers } = await net.fetch(pathToFileURL(file).href);
    return new Response(body, {
      status,
      headers: {
        'content-type': headers.get('content-type') ?? 'application/octet-stream',
        'content-security-policy': contentPolicy,
        'x-content-type-options': 'nosniff',
      },
    });
  });
}
