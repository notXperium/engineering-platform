import { titleOf, type Id, type Link } from '@platform/core/model';
import { inspectorTexts, noticeTexts } from '@platform/texts';
import { useMemo, useState } from 'react';
import { Button, IconButton } from '../components/button.tsx';
import { classes } from '../components/classes.ts';
import { HiddenObjects, ObjectRef } from '../components/object-ref.tsx';
import { fieldAt, fieldsOf, valueAt } from '../fields/field.ts';
import { textOfValue } from '../fields/value-text.ts';
import {
  useApp,
  useGraph,
  useSession,
  useSessionState,
  useVisibleModel,
} from '../state/context.ts';
import { leave } from '../state/session.ts';
import { useGoTo } from './go-to.ts';
import { besideRow, giveFocusBack } from './give-focus-back.ts';
import {
  canBeMadeAgain,
  contentOf,
  filterOf,
  linkedObjects,
  type LinkedObject,
  type LinkSide,
} from './link-choices.ts';
import { linkFaultOf, linkFieldsOf } from './link-fields.ts';
import { PropertyRow } from './property-row.tsx';
import { saveLink } from './saving.ts';

/** More rows of a group than this are shown only when asked for (docs/design.md, 11.5). */
const MOST_ROWS = 5;

export interface LinkRowsProps {
  readonly object: Id;
  readonly side: LinkSide;
  /** Path of a field of the other object that stands at the end of the row: "status". */
  readonly detail?: string | undefined;
  readonly showAll: boolean;
  readonly onShowAll: () => void;
}

/** The links of an object in one relation, seen from its end: one row each. */
export function LinkRows({ object, side, detail, showAll, onShowAll }: LinkRowsProps) {
  const graph = useGraph();
  const { hiddenLinks } = useVisibleModel();
  const links = useMemo(() => linkedObjects(graph, object, side), [graph, object, side]);
  const hidden = hiddenLinks(object, filterOf(side));
  const shown = showAll || links.length <= MOST_ROWS ? links : links.slice(0, MOST_ROWS);
  const more = links.length - shown.length;
  return (
    <>
      {shown.map((linked) => (
        <LinkRow key={linked.link.id} linked={linked} side={side} detail={detail} />
      ))}
      {more > 0 && (
        <div className="link-row">
          <Button small kind="subtle" label={inspectorTexts.showMore(more)} onClick={onShowAll} />
        </div>
      )}
      {hidden > 0 && (
        <div className="link-row">
          <HiddenObjects count={hidden} />
        </div>
      )}
      {links.length + hidden === 0 && (
        <div className="link-row link-row--none">{inspectorTexts.noLinks}</div>
      )}
    </>
  );
}

function LinkRow({
  linked,
  side,
  detail,
}: {
  readonly linked: LinkedObject;
  readonly side: LinkSide;
  readonly detail: string | undefined;
}) {
  const { link, other } = linked;
  const graph = useGraph();
  const goTo = useGoTo();
  const deleteLink = useDeleteLink();
  const [isOpen, setIsOpen] = useState(false);
  const fields = linkFieldsOf(graph, link.type);
  const hasFields = fields.length > 0;
  const name = titleOf(other) ?? '';
  // What says most about the link, such as the role of the end of an interface.
  const own = side.look?.detail === undefined ? undefined : valueAt(link, side.look.detail);
  const note =
    detail === undefined
      ? own
      : textOfValue(
          fieldAt(fieldsOf(graph, other.type), detail, other.type),
          valueAt(other, detail),
          graph,
        );
  return (
    <>
      <div
        className={classes('link-row', hasFields && 'link-row--fields', isOpen && 'link-row--open')}
      >
        {hasFields && (
          // Lies below everything else in the row, so a click next to it arrives here.
          <button
            type="button"
            className="link-row__toggle focus-inside"
            aria-expanded={isOpen}
            aria-label={inspectorTexts.linkFields(
              name,
              fields.map((field) => field.name),
            )}
            onClick={() => {
              setIsOpen(!isOpen);
            }}
          />
        )}
        <ObjectRef
          object={other}
          onSelect={() => {
            goTo(other.id);
          }}
        />
        {typeof note === 'string' && note !== '' && <span className="link-row__note">{note}</span>}
        <IconButton
          small
          icon="close"
          className="link-row__delete"
          label={inspectorTexts.deleteLink}
          onClick={({ currentTarget }) => {
            const beside = besideRow(currentTarget);
            leave(
              deleteLink(link, name).then(() => {
                giveFocusBack(beside);
              }),
            );
          }}
        />
      </div>
      {isOpen && hasFields && <LinkDetail link={link} name={name} />}
    </>
  );
}

function LinkDetail({ link, name }: { readonly link: Link; readonly name: string }) {
  return (
    <div className="link-detail">
      <LinkProperties link={link} name={name} />
    </div>
  );
}

/** The fields of the link itself. `name` says which link it is, for a message. */
export function LinkProperties({ link, name }: { readonly link: Link; readonly name: string }) {
  const session = useSession();
  const whole = useSessionState((state) => state.graph);
  return linkFieldsOf(whole, link.type).map((field) => (
    <PropertyRow
      key={field.path}
      field={field}
      value={valueAt(link, field.path)}
      fault={linkFaultOf(whole, link, field)}
      objectName={name}
      onSave={saveLink(session, link, field)}
    />
  ));
}

/** Without a question; the message offers to take it back (docs/design.md, 15.3 and 15.5). */
function useDeleteLink() {
  const { messages } = useApp();
  const session = useSession();
  return async (link: Link, name: string) => {
    const outcome = await session.execute('link.delete', { ids: [link.id] });
    if (!outcome.ok) return;
    const { rev } = session.store.getState();
    messages.toast({
      kind: 'success',
      text: inspectorTexts.deletedLink(name),
      action: {
        label: inspectorTexts.undo,
        run: () => {
          // The last step goes back as a step. After others, the same link is made
          // once more, unless something of it would get lost.
          if (session.store.getState().rev === rev) leave(session.undo());
          else if (!canBeMadeAgain(link)) {
            const text = noticeTexts.cannotUndo(inspectorTexts.newerChanges);
            messages.toast({ kind: 'refusal', text });
          } else {
            leave(session.execute('link.create', contentOf(link)).then(() => undefined));
          }
        },
      },
    });
  };
}
