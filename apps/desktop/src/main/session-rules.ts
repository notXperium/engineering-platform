import type { Session } from 'electron';

/** Rules for everything the window does, set once before it opens. */
export function restrictSession(session: Session): void {
  session.setPermissionRequestHandler((_contents, _permission, callback) => {
    callback(false);
  });
  session.setPermissionCheckHandler(() => false);
  // Chromium would download its dictionaries from a server of Google.
  session.setSpellCheckerLanguages([]);
  session.setSpellCheckerEnabled(false);
}
