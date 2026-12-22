import { appName } from '@platform/texts';
import { createRoot } from 'react-dom/client';
import { createApp, type App, type AppOptions } from './state/app.ts';
import { AppWindow } from './window/app-window.tsx';

export interface MountOptions extends AppOptions {
  readonly root: HTMLElement;
}

/** Starts the user interface inside the given element. */
export function mountApp({ root, ...options }: MountOptions): App {
  document.title = appName;
  const app = createApp(options);
  // What nobody has caught (04-code-aufbau.md, section 8). It still reaches the console.
  for (const kind of ['error', 'unhandledrejection'] as const) {
    window.addEventListener(kind, app.messages.unexpected);
  }
  createRoot(root).render(<AppWindow app={app} />);
  return app;
}
