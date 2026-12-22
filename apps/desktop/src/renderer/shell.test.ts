import { interfaceSizes, LONGEST_KEY, themes } from '@platform/ui';
import { expect, it, vi } from 'vitest';
import { readFromWindow } from '../shared/shell-messages.ts';
import { openShell } from './shell.ts';
import { currentSystem } from './system.ts';

function connect() {
  let arrive: (message: unknown) => void = () => undefined;
  const sendToShell = vi.fn();
  const shell = openShell({
    sendToShell,
    onShellMessage: (receiver) => {
      arrive = receiver;
    },
  });
  return {
    shell,
    sendToShell,
    arrive: (message: unknown) => {
      arrive(message);
    },
  };
}

it('asks for the appearance once somebody listens, and hands on what holds', () => {
  const { shell, sendToShell, arrive } = connect();
  expect(sendToShell).not.toHaveBeenCalled();
  const onAppearance = vi.fn();
  shell.onAppearance(onAppearance);
  expect(sendToShell).toHaveBeenCalledExactlyOnceWith({ kind: 'ready' });
  const appearance = { theme: 'light', interfaceSize: 90 };
  arrive({ kind: 'appearance', appearance });
  expect(onAppearance).toHaveBeenCalledExactlyOnceWith(appearance);
});

it('hands on the action that was picked, and nothing that is no message', () => {
  const { shell, arrive } = connect();
  const onAction = vi.fn();
  shell.onAction(onAction);
  arrive({ kind: 'action', id: 'edit.undo' });
  arrive({ kind: 'action', id: 'edit.undo', more: true });
  arrive('edit.undo');
  expect(onAction).toHaveBeenCalledExactlyOnceWith('edit.undo');
});

it('hands on that the application is about to end, and answers', () => {
  const { shell, sendToShell, arrive } = connect();
  const onAsked = vi.fn();
  shell.end?.onAsked(onAsked);
  arrive({ kind: 'end', target: 'window', more: true });
  expect(onAsked).not.toHaveBeenCalled();
  arrive({ kind: 'end', target: 'window' });
  expect(onAsked).toHaveBeenCalledExactlyOnceWith('window');
  for (const isReady of [false, true]) {
    shell.end?.answer('window', isReady);
    const message = { kind: 'end', target: 'window', isReady };
    expect(sendToShell).toHaveBeenLastCalledWith(message);
    expect(readFromWindow(message)).toEqual(message);
  }
});

it('sends only what the main process takes, with every value the window can choose', () => {
  const { shell, sendToShell } = connect();
  for (const theme of themes) {
    for (const interfaceSize of interfaceSizes) shell.setAppearance({ theme, interfaceSize });
  }
  shell.reportMenu({ 'edit.undo': { enabled: true, detail: 'Move element' } });
  shell.run('fullScreen');
  shell.copyKey('EL-007');
  expect(sendToShell).toHaveBeenLastCalledWith({ kind: 'copy-key', key: 'EL-007' });
  expect(sendToShell).toHaveBeenCalledTimes(18);
  for (const [message] of sendToShell.mock.calls) expect(readFromWindow(message)).toEqual(message);
});

it.each([
  ['MacIntel', 'mac'],
  ['Win32', 'windows'],
  ['Linux x86_64', 'windows'],
])('on %s it looks as on %s', (platform, system) => {
  expect(currentSystem(platform)).toBe(system);
});

it('offers exactly the keys for the clipboard that the main process takes', () => {
  const ofLength = (length: number) => ({ kind: 'copy-key', key: 'REQ-'.padEnd(length, '9') });
  expect(readFromWindow(ofLength(LONGEST_KEY))).toEqual(ofLength(LONGEST_KEY));
  expect(readFromWindow(ofLength(LONGEST_KEY + 1))).toBeUndefined();
});
