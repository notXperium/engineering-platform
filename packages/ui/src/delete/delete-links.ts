// Deleting links, for every way that leads there: "Delete" on a selected line
// and the cross in the inspector (docs/design.md, 15.3 and 15.5).

import { otherEnd, titleOf, type GraphReader, type Id, type Link } from '@platform/core/model';
import { deleteTexts, noticeTexts } from '@platform/texts';
import type { App } from '../state/app.ts';
import { leave, type Session } from '../state/session.ts';

/**
 * Deletes the links in one step, without a question. The message offers to take
 * back exactly this, also after something else was changed. `seenFrom` is the
 * object at which the user looks: the message then names only the other end.
 */
export async function deleteLinks(
  app: Pick<App, 'messages'>,
  session: Session,
  ids: readonly Id[],
  seenFrom?: Id,
): Promise<boolean> {
  const { graph } = session.store.getState();
  const links = ids.map((id) => graph.link(id)).filter((link) => link !== undefined);
  if (links.length === 0) return false;
  const outcome = await session.execute('link.delete', { ids: links.map(({ id }) => id) });
  if (!outcome.ok) return false;
  const { rev } = session.store.getState();
  app.messages.toast({
    kind: 'success',
    text: sentence(graph, links, seenFrom),
    action: {
      label: deleteTexts.undo,
      run: () => {
        // The last step goes back as a step.
        if (session.store.getState().rev === rev) leave(session.undo());
        else if (links.every(canBeMadeAgain)) leave(makeAgain(session, links));
        else {
          const text = noticeTexts.cannotUndo(deleteTexts.newerChanges);
          app.messages.toast({ kind: 'refusal', text });
        }
      },
    },
  });
  return true;
}

function sentence(graph: GraphReader, links: readonly Link[], seenFrom: Id | undefined): string {
  const nameOf = (id: Id) => {
    const object = graph.object(id);
    return (object && titleOf(object)) ?? '';
  };
  const [only, ...others] = links;
  if (!only || others.length > 0) return deleteTexts.deletedLinks(links.length);
  return seenFrom === undefined
    ? deleteTexts.deletedLinkBetween(nameOf(only.source), nameOf(only.target))
    : deleteTexts.deletedLinkTo(nameOf(otherEnd(only, seenFrom)));
}

/** What `link.create` can write. Whatever else a line of the file holds would get lost. */
const writable = ['id', 'type', 'source', 'target', 'props', 'variants'];
const canBeMadeAgain = (link: Link): boolean =>
  Object.keys(link).every((name) => writable.includes(name));

/** The same links once more, with their identifiers and fields, in one step. */
async function makeAgain(session: Session, links: readonly Link[]): Promise<void> {
  const commands = links.map(({ id, type, source, target, props, variants }) => ({
    name: 'link.create',
    input: {
      ...{ id, type, source, target },
      ...(props !== undefined && { props }),
      ...(variants !== undefined && { variants }),
    },
  }));
  const [only, ...others] = commands;
  if (only && others.length === 0) await session.execute(only.name, only.input);
  else {
    const label = { key: 'command.link.create', params: { count: links.length } };
    await session.execute('batch', { commands, label });
  }
}
