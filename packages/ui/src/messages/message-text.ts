// From what the service refers to, to what the user reads.

import { keyOf, titleOf, type GraphReader, type Id } from '@platform/core/model';
import type { CommandError, TextRef } from '@platform/protocol';
import { messageText, messageTexts } from '@platform/texts';

const unknownKey: TextRef = { key: 'error.internal' };

/** Never shows a key, not even one that the texts do not know. */
export function refText(
  ref: TextRef,
  context: { readonly type?: string; readonly name?: string } = {},
): string {
  return messageText(Object.hasOwn(messageTexts, ref.key) ? ref : unknownKey, context);
}

/** What the texts want to know about an object: its type, and how the user calls it. */
export function objectContext(
  graph: GraphReader,
  id: Id | undefined,
): { readonly type?: string; readonly name?: string } {
  const object = id === undefined ? undefined : graph.object(id);
  if (!object) return {};
  const name = titleOf(object) ?? keyOf(object);
  return { type: object.type, ...(name !== undefined && { name }) };
}

/** The reason in one sentence. Of several, the first one: the others follow from it as a rule. */
export function errorText(error: CommandError, graph?: GraphReader): string {
  const [issue] = error.issues ?? [];
  if (!issue) return refText(error.message);
  return refText(issue.message, graph ? objectContext(graph, issue.objectId) : {});
}
