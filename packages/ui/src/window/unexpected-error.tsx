import { actionTexts, componentTexts, noticeTexts } from '@platform/texts';
import { Component, useState, type ReactNode } from 'react';
import { useStore } from 'zustand';
import { Checkbox } from '../components/toggles.tsx';
import { Dialog } from '../components/dialog.tsx';
import { useApp, useAppState } from '../state/context.ts';

/**
 * Something went wrong that nobody could foresee (docs/design.md, 15.3).
 * Saving the diagnostics file comes with AP7b; until then its button is off.
 */
export function UnexpectedErrorDialog() {
  const app = useApp();
  const isOpen = useStore(app.messages.store, (state) => state.hasUnexpectedError);
  const hasProject = useAppState(({ session }) => session !== undefined);
  const save = useAppState((state) => state.saveDiagnostics);
  const [includeProject, setIncludeProject] = useState(false);
  return (
    <Dialog
      open={isOpen}
      onClose={app.messages.closeUnexpected}
      title={noticeTexts.unexpectedTitle}
      closeLabel={componentTexts.close}
      action={{
        label: actionTexts['help.save-diagnostics'],
        disabled: save === undefined,
        run: () => {
          app.messages.closeUnexpected();
          save?.({ includeProject });
        },
      }}
    >
      <p>{noticeTexts.unexpected}</p>
      <p>{noticeTexts.diagnosticsHelp}</p>
      {hasProject && (
        <Checkbox
          label={noticeTexts.includeProject}
          checked={includeProject}
          disabled={save === undefined}
          onChange={setIncludeProject}
        />
      )}
    </Dialog>
  );
}

interface ErrorBoundaryProps {
  readonly children: ReactNode;
  readonly onError: () => void;
}

/** Catches what a part of the window throws while it draws. The rest goes on. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, { readonly hasFailed: boolean }> {
  override state = { hasFailed: false };

  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  override componentDidCatch() {
    this.props.onError();
  }

  override render() {
    return this.state.hasFailed ? null : this.props.children;
  }
}
