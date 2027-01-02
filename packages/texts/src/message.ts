import { commandTexts } from './commands.ts';
import { errorTexts } from './errors.ts';
import { findingTexts } from './findings.ts';
import { projectsPlaceTexts } from './projects-place.ts';
import type { TextParams, Texts } from './text.ts';

/** All texts that the service refers to. It never sends sentences, only their keys. */
export const messageTexts: Texts = {
  ...commandTexts,
  ...findingTexts,
  ...errorTexts,
  ...projectsPlaceTexts,
};

/**
 * The text behind a reference from the service. `context` adds what only the
 * user interface knows: `type`, the type of the object it is about, because
 * some fields have another name there, and `name`, the title of that object.
 * A key without a text comes back as it is, so that nothing goes unseen.
 */
export function messageText(
  ref: { readonly key: string; readonly params?: TextParams },
  context: { readonly type?: string; readonly name?: string } = {},
): string {
  const text = Object.hasOwn(messageTexts, ref.key) ? messageTexts[ref.key] : undefined;
  if (text === undefined) return ref.key;
  return typeof text === 'string' ? text : text({ ...context, ...ref.params });
}
