import type { Shell } from '@platform/ui';
import type { AppBridge } from '../shared/bridge.ts';
import { readToWindow, type FromWindow } from '../shared/shell-messages.ts';

/** The window's end of the channel to the main process. */
export function openShell(bridge: Pick<AppBridge, 'sendToShell' | 'onShellMessage'>): Shell {
  const appearances = new Set<Parameters<Shell['onAppearance']>[0]>();
  const actions = new Set<Parameters<Shell['onAction']>[0]>();
  const ends = new Set<Parameters<NonNullable<Shell['end']>['onAsked']>[0]>();
  const send = (message: FromWindow) => {
    bridge.sendToShell(message);
  };

  bridge.onShellMessage((received) => {
    const message = readToWindow(received);
    if (message?.kind === 'appearance') {
      for (const listener of appearances) listener(message.appearance);
    } else if (message?.kind === 'action') {
      for (const listener of actions) listener(message.id);
    } else if (message?.kind === 'end') {
      for (const listener of ends) listener(message.target);
    }
  });

  return {
    setAppearance: (appearance) => {
      send({ kind: 'appearance', appearance });
    },
    reportMenu: (items) => {
      send({ kind: 'menu', items: { ...items } });
    },
    run: (task) => {
      send({ kind: 'run', task });
    },
    copyKey: (key) => {
      send({ kind: 'copy-key', key });
    },
    onAppearance: (listener) => {
      appearances.add(listener);
      send({ kind: 'ready' });
    },
    onAction: (listener) => {
      actions.add(listener);
    },
    end: {
      onAsked: (listener) => {
        ends.add(listener);
      },
      answer: (target, isReady) => {
        send({ kind: 'end', target, isReady });
      },
    },
  };
}
