// "Delete" for whatever is selected, in every view (docs/design.md, 14.4 and
// 15.3). It is always there while a project is open; views only select.

import { STRUCTURE_RELATION, titleOf, type GraphReader, type Id } from '@platform/core/model';
import type { CommandError } from '@platform/protocol';
import { deleteTexts, noticeTexts } from '@platform/texts';
import { useState } from 'react';
import { Dialog, FactList } from '../components/dialog.tsx';
import { RadioGroup } from '../components/toggles.tsx';
import type { App } from '../state/app.ts';
import { findGraphPage, type StructureOwner } from '../graph/graph-pages.ts';
import { useAction, useApp, useSelection, useSession } from '../state/context.ts';
import { leave, type Session } from '../state/session.ts';
import {
  commandsOf,
  consequencesOf,
  countOfPlan,
  labelOf,
  needsQuestion,
  planOf,
  typeOfPlan,
  type Children,
  type Consequences,
  type DeletePlan,
} from './plan.ts';
import { deleteLinks } from './delete-links.ts';
import { useStandingAction } from './use-standing-action.ts';

interface Question {
  readonly plan: DeletePlan;
  readonly graph: GraphReader;
  readonly owner: StructureOwner;
  /** For each answer what goes with it. */
  readonly consequences: Readonly<Record<Children, Consequences>>;
}

export function DeleteSelection() {
  const { dialog, ...deletion } = useDeletion(useSelection());
  useStandingAction('object.delete', deletion);
  return dialog;
}

/**
 * For a view that shows only some of the selected objects, as the graph: as long
 * as there are others, "Delete" there means those that it shows.
 */
export function DeleteShown({
  ids,
  isPartial,
}: {
  readonly ids: readonly Id[];
  readonly isPartial: boolean;
}) {
  const { dialog, ...deletion } = useDeletion(ids);
  useAction('object.delete', isPartial ? { ...deletion, isPartial } : undefined);
  return dialog;
}

/** Deletes these objects and links, and asks first where the user has to know something. */
function useDeletion(ids: readonly Id[]) {
  const app = useApp();
  const session = useSession();
  const [question, setQuestion] = useState<Question>();
  // The module that owns the structure says how an element is deleted.
  const owner = findGraphPage(app);

  const enabled = owner !== undefined && ids.length > 0 && question === undefined;
  const run = () => {
    if (!owner) return;
    leave(
      ask(app, session, owner, ids).then((asked) => {
        if (asked) setQuestion(asked);
      }),
    );
  };
  const dialog = question && (
    <DeleteDialog
      question={question}
      onClose={() => {
        setQuestion(undefined);
      }}
      onDelete={(children) => {
        setQuestion(undefined);
        leave(carryOut(app, session, question.owner, question.plan, children));
      }}
    />
  );
  return { enabled, run, dialog };
}

/** Deletes at once what takes nothing along. Otherwise gives what the user has to be asked. */
async function ask(
  app: App,
  session: Session,
  owner: StructureOwner,
  selection: readonly Id[],
): Promise<Question | undefined> {
  const { graph } = session.store.getState();
  const plan = planOf(graph, selection);
  if (countOfPlan(plan) === 0) return undefined;
  const preview = async (children: Children): Promise<Consequences | CommandError> => {
    const answer = await app.client.call('session.preview', {
      sessionId: session.sessionId,
      commands: commandsOf(plan, children, owner.commands.remove).map(({ name, input }) => ({
        name,
        input,
      })),
    });
    if (!answer.ok) return answer.error;
    const { changes, issues } = answer.result;
    const [issue] = issues;
    return issue
      ? { code: 'constraint', message: issue.message, issues }
      : consequencesOf(plan, changes, owner.interfaces);
  };
  const withChildren = await preview('delete');
  const without = plan.hasChildren ? await preview('lift') : withChildren;
  for (const answer of [withChildren, without]) {
    if (!('code' in answer)) continue;
    app.messages.refused(answer, { graph });
    return undefined;
  }
  if ('code' in withChildren || 'code' in without) return undefined;
  if (needsQuestion(graph, plan, withChildren)) {
    return { plan, graph, owner, consequences: { delete: withChildren, lift: without } };
  }
  await carryOut(app, session, owner, plan, 'delete');
  return undefined;
}

async function carryOut(
  app: App,
  session: Session,
  { commands: { remove } }: StructureOwner,
  plan: DeletePlan,
  children: Children,
): Promise<void> {
  if (plan.links.length === countOfPlan(plan)) {
    await deleteLinks(app, session, plan.links);
    return;
  }
  const before = session.store.getState().graph;
  const commands = commandsOf(plan, children, remove).map(({ name, input }) => ({ name, input }));
  const [only, ...others] = commands;
  if (!only) return;
  const label = labelOf(before, plan);
  const outcome =
    others.length === 0 && !label
      ? await session.execute(only.name, only.input)
      : await session.execute('batch', {
          commands,
          ...(label && {
            label: { key: label.key, ...(label.params && { params: { ...label.params } }) },
          }),
        });
  if (!outcome.ok) return;
  const { graph, rev } = session.store.getState();
  app.messages.toast({
    kind: 'success',
    text: sentence(before, graph, plan),
    action: {
      label: deleteTexts.undo,
      run: () => {
        // The service takes back the last step only.
        if (session.store.getState().rev === rev) {
          leave(session.undo());
          return;
        }
        const text = noticeTexts.cannotUndo(deleteTexts.newerChanges);
        app.messages.toast({ kind: 'refusal', text });
      },
    },
  });
}

/** "Deleted “Faceplate” and 2 child elements." */
function sentence(before: GraphReader, after: GraphReader, plan: DeletePlan): string {
  const count = countOfPlan(plan);
  const type = typeOfPlan(before, plan);
  if (count > 1) return deleteTexts.deletedMany(type, count);
  const [id = ''] = [...plan.elements, ...plan.others];
  const object = before.object(id);
  const name = (object && titleOf(object)) ?? '';
  const inside = before
    .reachable(id, STRUCTURE_RELATION, 'out')
    .filter((one) => after.object(one.id) === undefined);
  return inside.length > 0
    ? deleteTexts.deletedWithChildren(name, inside.length)
    : deleteTexts.deleted(name);
}

interface DeleteDialogProps {
  readonly question: Question;
  readonly onClose: () => void;
  readonly onDelete: (children: Children) => void;
}

function DeleteDialog({ question, onClose, onDelete }: DeleteDialogProps) {
  const { plan, graph, consequences } = question;
  const [children, setChildren] = useState<Children>('delete');
  const { childElements, links, interfaces } = consequences[children];
  const count = countOfPlan(plan);
  const type = typeOfPlan(graph, plan);
  const [first] = [...plan.elements, ...plan.others];
  const object = first === undefined ? undefined : graph.object(first);
  const inside = consequences.delete.childElements;
  const facts = [
    { count: childElements, text: deleteTexts.childElements(childElements) },
    { count: links, text: deleteTexts.links(links) },
    { count: interfaces, text: deleteTexts.interfaces(interfaces) },
  ].filter((fact) => fact.count > 0);

  return (
    <Dialog
      open
      onClose={onClose}
      title={
        count === 1
          ? deleteTexts.title((object && titleOf(object)) ?? '')
          : deleteTexts.titleMany(type, count)
      }
      action={{
        label: count === 1 ? deleteTexts.action(type) : deleteTexts.actionMany(type, count),
        danger: true,
        run: () => {
          onDelete(children);
        },
      }}
    >
      {facts.length > 0 && (
        <>
          <p>{deleteTexts.affects}</p>
          <FactList facts={facts} />
        </>
      )}
      {plan.hasChildren && (
        <RadioGroup
          label={deleteTexts.childElements(inside)}
          value={children}
          onChange={(value) => {
            setChildren(value === 'lift' ? 'lift' : 'delete');
          }}
          options={[
            {
              value: 'delete',
              label: deleteTexts.withChildren,
              hint: deleteTexts.withChildrenHint(inside),
            },
            {
              value: 'lift',
              label: deleteTexts.keepChildren,
              hint: keepHint(graph, plan, inside),
            },
          ]}
        />
      )}
      <p className="delete-hint">{deleteTexts.undoHint}</p>
    </Dialog>
  );
}

/** Where the child elements go. */
function keepHint(graph: GraphReader, { elements }: DeletePlan, count: number): string {
  const [only, ...others] = new Set(
    elements.map(
      (id) => graph.linksOf(id, { type: STRUCTURE_RELATION, direction: 'in' })[0]?.source,
    ),
  );
  if (others.length > 0) return deleteTexts.keepChildrenSomewhereHint(count);
  const parent = only === undefined ? undefined : graph.object(only);
  return parent
    ? deleteTexts.keepChildrenHint(count, titleOf(parent) ?? '')
    : deleteTexts.keepUnplacedHint(count);
}
