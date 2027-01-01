import { textRefs } from '@platform/testing';
import { noticeTexts } from '@platform/texts';
import { describe, expect, it, vi } from 'vitest';
import { errorText, refText } from './message-text.ts';
import { createMessages } from './messages.ts';

const error = (key: string, code: 'constraint' | 'conflict' | 'internal' = 'constraint') => ({
  code,
  message: { key },
});

describe('the text of an error', () => {
  it('is never a key, for everything that the service can say', () => {
    expect(textRefs.length).toBeGreaterThan(90);
    for (const ref of textRefs) {
      const text = refText(ref);
      expect(text).not.toContain(ref.key);
      // Or with the name of an object, in quotation marks and as the user writes it.
      const begins = text.startsWith(`“${String(ref.params?.['name'])}”`) || /^[A-Z]/.test(text);
      expect([text, begins]).toEqual([text, true]);
    }
  });

  it('is a sentence for a key that nobody knows', () => {
    expect(refText({ key: 'error.unheard-of' })).toMatch(/ran into an unexpected error\.$/);
  });

  it('is the reason of the first issue', () => {
    const issues = ['error.constraint.cycle', 'error.constraint.missing-end'].map((key) => ({
      path: '',
      code: 'x',
      message: { key, params: { relation: 'contains' } },
    }));
    expect(errorText({ ...error('error.constraint.missing-end'), issues })).toBe(
      'The link “Contains” would close a circle.',
    );
  });
});

describe('the way of a message (docs/design.md, 15.1)', () => {
  it('a refusal becomes a toast with its reason', () => {
    const messages = createMessages();
    messages.refused(error('error.constraint.root-element'));
    expect(messages.store.getState().toasts).toMatchObject([
      { kind: 'refusal', text: 'The root element can’t be deleted.' },
    ]);
  });

  it('a refused Undo says what did not work, and then why', () => {
    const messages = createMessages();
    const refused = {
      code: 'conflict' as const,
      message: { key: 'error.conflict.field-changed', params: { field: 'title' } },
    };
    messages.refused(refused, { sentence: noticeTexts.cannotUndo });
    expect(messages.store.getState().toasts[0]?.text).toBe(
      'Can’t undo: the title was changed in the meantime.',
    );
  });

  it.each(['error.internal', 'error.store.unexpected', 'error.unheard-of'])(
    'what nobody expected opens the dialog: %s',
    (key) => {
      const messages = createMessages();
      messages.refused(error(key, 'internal'));
      expect(messages.store.getState()).toEqual({ toasts: [], hasUnexpectedError: true });
      messages.closeUnexpected();
      expect(messages.store.getState().hasUnexpectedError).toBe(false);
    },
  );

  it('a service that is gone says nothing here: a banner stays for that', () => {
    const messages = createMessages();
    messages.refused(error('error.internal.connection-closed', 'internal'));
    expect(messages.store.getState()).toEqual({ toasts: [], hasUnexpectedError: false });
  });
});

describe('toasts', () => {
  it('are at most three, and a new one replaces the last of its kind', () => {
    const messages = createMessages();
    for (const kind of ['info', 'undo', 'redo', 'success'] as const) {
      messages.toast({ kind, text: kind });
    }
    messages.toast({ kind: 'redo', text: 'again' });
    const { toasts } = messages.store.getState();
    expect(toasts.map(({ text }) => text)).toEqual(['undo', 'success', 'again']);
  });

  it('go away one by one', () => {
    const messages = createMessages();
    messages.toast({ kind: 'info', text: 'a', action: { label: 'Undo', run: vi.fn() } });
    messages.toast({ kind: 'undo', text: 'b' });
    const [first] = messages.store.getState().toasts;
    messages.closeToast(first?.id ?? 0);
    expect(messages.store.getState().toasts.map(({ text }) => text)).toEqual(['b']);
  });
});
