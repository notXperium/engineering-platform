import type { AppInfo } from '@platform/protocol';
import { appInfoTexts as texts, appName } from '@platform/texts';

export type AppInfoState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'failed' }
  | { readonly kind: 'ready'; readonly info: AppInfo };

/** Shows what the service answers to "app.info". Replaced by the real window in AP7. */
export function AppInfoPage({ state }: { readonly state: AppInfoState }) {
  return (
    <main data-state={state.kind}>
      <h1>{appName}</h1>
      <Content state={state} />
    </main>
  );
}

function Content({ state }: { readonly state: AppInfoState }) {
  if (state.kind === 'loading') return <p>{texts.loading}</p>;
  if (state.kind === 'failed') return <p role="alert">{texts.failed}</p>;
  const { appVersion, formatVersion, protocolVersion, os } = state.info;
  return (
    <dl>
      <dt>{texts.appVersion}</dt>
      <dd>{appVersion}</dd>
      <dt>{texts.formatVersion}</dt>
      <dd>{formatVersion}</dd>
      <dt>{texts.protocolVersion}</dt>
      <dd>{protocolVersion}</dd>
      <dt>{texts.operatingSystem}</dt>
      <dd>{`${os.platform} ${os.version} (${os.arch})`}</dd>
    </dl>
  );
}
