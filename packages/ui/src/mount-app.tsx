import type { ModuleUi } from '@platform/extension-api/ui';
import type { Channel } from '@platform/protocol';
import { appName } from '@platform/texts';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AppInfoPage } from './app-info-page.tsx';
import type { AppInfoState } from './app-info-page.tsx';
import { createServiceClient } from './service-client.ts';
import type { ServiceClient } from './service-client.ts';

export interface AppOptions {
  readonly root: HTMLElement;
  /** Connection to the service. */
  readonly channel: Channel;
  /** User-interface sides of all modules. The frame shows them from AP7 on. */
  readonly moduleUis: readonly ModuleUi[];
}

/** Starts the user interface inside the given element. */
export function mountApp({ root, channel }: AppOptions): void {
  document.title = appName;
  createRoot(root).render(<App client={createServiceClient(channel)} />);
}

function App({ client }: { readonly client: ServiceClient }) {
  const [state, setState] = useState<AppInfoState>({ kind: 'loading' });
  useEffect(() => {
    client.call('app.info', null).then(
      (answer) => {
        setState(answer.ok ? { kind: 'ready', info: answer.result } : { kind: 'failed' });
      },
      () => {
        setState({ kind: 'failed' });
      },
    );
  }, [client]);
  return <AppInfoPage state={state} />;
}
