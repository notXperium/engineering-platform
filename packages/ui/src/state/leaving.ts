// The way out of a project: closing it, going on to another one, ending the
// application. Nothing that was typed is lost on the way, and changes that
// could not be written only if the user says so (docs/design.md, 8.3 and 15.3).

import { titleOf } from '@platform/core/model';
import type { CommandError } from '@platform/protocol';
import { isServiceGone, type Messages } from '../messages/messages.ts';
import type { ServiceClient } from '../service-client.ts';
import type { Session } from './session.ts';

export interface LeavingOptions {
  readonly client: ServiceClient;
  readonly messages: Messages;
  /** "Close without saving?" true if the user gives the last changes up. */
  readonly askToDiscard: (projectName: string) => Promise<boolean>;
}

export interface Leaving {
  /** Closes the project in the service. false if it stays open; the user then knows why. */
  readonly close: (session: Session) => Promise<boolean>;
  /**
   * Before the application ends: has everything written, without closing the
   * project. "discarded" if the user gave the last changes up; the project is
   * closed then.
   */
  readonly prepareEnd: (session: Session) => Promise<'saved' | 'discarded' | 'stays'>;
  /** Has only that handed over which is being edited. false if it was refused. */
  readonly takeOver: (session: Session) => Promise<boolean>;
}

export function createLeaving({ client, messages, askToDiscard }: LeavingOptions): Leaving {
  const discard = async (session: Session): Promise<boolean> => {
    const name = titleOf(session.store.getState().graph.project) ?? '';
    if (!(await askToDiscard(name))) return false;
    const { sessionId } = session;
    const answer = await client.call('projects.close', { sessionId, discardUnsaved: true });
    if (answer.ok || isOver(answer.error)) return true;
    messages.refused(answer.error);
    return false;
  };

  return {
    close: async (session) => {
      if (!(await takeOver(session))) return false;
      const answer = await client.call('projects.close', { sessionId: session.sessionId });
      if (answer.ok || isOver(answer.error)) return true;
      const { code, message } = answer.error;
      if (code === 'conflict' && message.key === 'error.conflict.unsaved-changes') {
        return discard(session);
      }
      messages.refused(answer.error);
      return false;
    },
    prepareEnd: async (session) => {
      if (!(await takeOver(session))) return 'stays';
      const answer = await client.call('session.save', { sessionId: session.sessionId });
      // Without the service there is nothing left that could be written.
      if (answer.ok || isOver(answer.error) || isServiceGone(answer.error)) return 'saved';
      return (await discard(session)) ? 'discarded' : 'stays';
    },
    takeOver,
  };
}

/** The service does not know the session any more: the project is closed already. */
function isOver({ code, message }: CommandError): boolean {
  return code === 'not-found' && message.key === 'error.not-found.session';
}

/**
 * An input of the project whose text was refused and still stands there; not
 * one of a dialog. Whatever refuses an input puts this mark on it, or on an
 * element around it, for as long as that text would be lost.
 */
const refusedInput = '[data-zone] [data-refused-input]';

/**
 * Has whatever is being edited handed over, and waits until the service has
 * answered. false if something was refused: its reason stands at the field,
 * which gets the focus, or in a toast.
 */
async function takeOver(session: Session): Promise<boolean> {
  const before = document.activeElement;
  leaveField(before);
  let isRefused = false;
  for (;;) {
    // A field notices only a moment later that the focus has left it for good.
    await nextTask();
    await nextTask();
    const commands = session.unanswered();
    if (commands.length === 0) break;
    const outcomes = await Promise.all(commands);
    if (outcomes.some(({ ok }) => !ok)) isRefused = true;
  }
  const refused = document.querySelector<HTMLElement>(refusedInput);
  const input = refused?.querySelector<HTMLElement>('input, textarea, [contenteditable]');
  // The question that may follow gives the focus back to where it was.
  const target = input ?? refused ?? (before?.isConnected ? before : undefined);
  if (target instanceof HTMLElement && target !== document.body) target.focus();
  return !isRefused && refused === null;
}

/**
 * Not only `blur`: a list that belongs to a field closes, and hands over what
 * was picked, when something else gets the focus.
 */
function leaveField(field: Element | null): void {
  const elsewhere = document.querySelector<HTMLElement>(
    '[data-zone="workspace"] [data-zone-start]',
  );
  elsewhere?.focus({ preventScroll: true });
  if (document.activeElement === field && field instanceof HTMLElement) field.blur();
}

const nextTask = () =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve);
  });
