import { titleOf } from '@platform/core/model';
import { graphTexts } from '@platform/texts';
import { memo } from 'react';
import { Button } from '../components/button.tsx';
import { classes } from '../components/classes.ts';
import { ObjectRef } from '../components/object-ref.tsx';
import { Popover } from '../components/popover.tsx';
import { Shortened } from '../components/tooltip.tsx';
import { Icon } from '../icons/icon.tsx';
import { leave } from '../state/session.ts';
import { useGraph } from '../state/context.ts';
import { useEditor, useEditorState } from './editor-context.ts';
import { readingOf, titleIn } from './flow.ts';
import { standsFor, type HiddenLink, type MergedLine } from './structure.ts';

/**
 * The number on a merged line, and the list behind it (docs/design.md, 9.5). It
 * moves with its line; nothing in here changes then.
 */
export const MergedCount = memo(function MergedCount({ line }: { readonly line: MergedLine }) {
  const editor = useEditor();
  const isOpen = useEditorState(({ openLine }) => openLine === line.id);
  const isSelected = useEditorState(({ selection }) =>
    line.links.some(({ stands }) => selection.has(stands)),
  );
  const isMatch = useEditorState(({ search }) => search?.matches[search.current] === line.id);
  const structure = useEditorState((state) => state.structure);
  const ends = [titleIn(structure, line.from), titleIn(structure, line.to)] as const;
  const title = graphTexts.linksBetween(line.links.length, ...ends);
  const isBoth = line.collapsed.length === 2;

  return (
    <Popover
      open={isOpen}
      onOpenChange={(open) => {
        editor.setOpenLine(open ? line.id : undefined);
      }}
      title={title}
      trigger={
        <button
          type="button"
          className={classes(
            'g-count nokey nopan',
            (isOpen || isSelected) && 'g-count--selected',
            isMatch && 'is-match',
          )}
          tabIndex={-1}
          aria-label={title}
          onContextMenu={() => {
            if (!isSelected) editor.select(standsFor(line));
          }}
        >
          {line.links.length}
        </button>
      }
      actions={
        <Button
          icon="expand"
          label={isBoth ? graphTexts.expandBoth : graphTexts.expand}
          onClick={() => {
            leave(editor.expandLine(line));
          }}
        />
      }
    >
      <ul className="g-links">
        {line.links.map((link) => (
          <LinkRow key={link.stands} link={link} />
        ))}
      </ul>
    </Popover>
  );
});

function LinkRow({ link: { stands, relation, from, to } }: { readonly link: HiddenLink }) {
  const editor = useEditor();
  const graph = useGraph();
  const ends = useEditorState(({ structure }) => structure.interfaces.ends);
  const object = graph.object(stands);
  const nameOf = (id: string) => {
    const end = graph.object(id);
    return (end && titleOf(end)) ?? '';
  };
  return (
    <li>
      <button
        type="button"
        className="g-links__row focus-inside"
        onClick={() => {
          editor.setOpenLine(undefined);
          editor.select([stands]);
        }}
      >
        {relation === ends && object ? (
          <ObjectRef object={object} />
        ) : (
          <span className="objref">
            <Icon name="link" />
            {sentence(readingOf(relation))}
          </span>
        )}
        <Shortened className="g-links__ends" text={graphTexts.ends(nameOf(from), nameOf(to))} />
      </button>
    </li>
  );
}

/** "Runs on": at the start of a row, a reading begins with a capital letter. */
const sentence = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
