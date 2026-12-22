import { componentTexts, noticeTexts } from '@platform/texts';
import { Banner } from '../components/banner.tsx';
import { Button } from '../components/button.tsx';
import { Popover } from '../components/popover.tsx';
import { refText } from '../messages/message-text.ts';
import {
  useActionState,
  useApp,
  useAppState,
  useSession,
  useSessionState,
} from '../state/context.ts';

/** States that last and touch the whole project (docs/design.md, 15.3). */
export function ProjectBanners() {
  const session = useSession();
  const saveFailed = useSessionState((state) => state.saveFailed);
  const saveProblem = useSessionState((state) => state.saveProblem);
  const reloaded = useSessionState((state) => state.reloaded);
  const hasLineBack = useSessionState((state) => state.hasLineBack);
  const dismiss = (
    <Button kind="subtle" label={componentTexts.dismiss} onClick={session.dismissReloaded} />
  );
  return (
    <>
      <ConnectionBanner />
      {saveFailed && (
        <Banner kind="problem" text={saveProblem ?? noticeTexts.saveFailed}>
          <ActionButton id="session.save" />
          <ActionButton id="help.save-diagnostics" subtle />
        </Banner>
      )}
      {reloaded && reloaded.skipped.length === 0 && (
        <Banner kind="info" text={noticeTexts.reloaded}>
          {dismiss}
        </Banner>
      )}
      {reloaded && reloaded.skipped.length > 0 && (
        <Banner
          kind="warning"
          text={noticeTexts.skipped(reloaded.skipped.length, reloaded.unsaved)}
        >
          <Popover
            align="end"
            label={noticeTexts.showDetails}
            trigger={<Button label={noticeTexts.showDetails} />}
          >
            <ul className="plain-list">
              {reloaded.skipped.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ul>
          </Popover>
          {dismiss}
        </Banner>
      )}
      {hasLineBack && (
        <Banner kind="info" text={noticeTexts.lineBack}>
          <Button kind="subtle" label={componentTexts.dismiss} onClick={session.dismissLineBack} />
        </Banner>
      )}
    </>
  );
}

/** The service is gone, and nothing works without it. */
export function ConnectionBanner() {
  const hasFailed = useAppState(({ connection }) => connection === 'failed');
  return (
    hasFailed && (
      <Banner kind="problem" text={refText({ key: 'error.internal.connection-closed' })} />
    )
  );
}

/** Off until somebody has registered the action. */
function ActionButton({ id, subtle }: { readonly id: string; readonly subtle?: boolean }) {
  const app = useApp();
  const { label, enabled } = useActionState(id);
  return (
    <Button
      label={label}
      kind={subtle ? 'subtle' : 'normal'}
      disabled={!enabled}
      onClick={() => app.actions.run(id)}
    />
  );
}
