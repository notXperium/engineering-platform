import { ConnectionBanner } from '../window/project-banners.tsx';
import { zone } from '../window/zones.ts';

/** What fills the window while no project is open. AP7b puts the list of projects here. */
export function StartPage() {
  return (
    <main className="app-window__empty focus-inside" tabIndex={-1} {...zone('workspace')}>
      <ConnectionBanner />
    </main>
  );
}
