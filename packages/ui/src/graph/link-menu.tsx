// What the user is asked before a link can be made (docs/design.md, 9.7 and 8.9).

import { titleOf, type Id, type ModelObject } from '@platform/core/model';
import { graphTexts, pickerTexts, relationTexts } from '@platform/texts';
import { useState } from 'react';
import { Menu, type MenuItem } from '../components/menu.tsx';
import { Picker } from '../components/picker.tsx';
import { useGraph } from '../state/context.ts';
import { leave } from '../state/session.ts';
import { useEditor, useEditorState } from './editor-context.ts';
import type { Choice } from './editor.ts';
import type { LinkChoice, LinkOption } from './link-options.ts';

export function LinkMenu() {
  const choice = useEditorState((state) => state.choice);
  const [recent, setRecent] = useState<readonly Id[]>([]);
  if (!choice) return null;
  // Another question is another menu, not the same one with other entries.
  const key = `${choice.kind} ${choice.from}`;
  if (choice.kind !== 'object') return <Question key={key} choice={choice} />;
  return (
    <ObjectChoice
      key={key}
      choice={choice}
      recent={recent}
      onPicked={(id) => {
        setRecent([id, ...recent.filter((one) => one !== id)]);
      }}
    />
  );
}

/** Nothing to see: the place on the screen where the menu opens. */
function Anchor({ at, ...rest }: Pick<Choice, 'at'>) {
  return (
    <button
      type="button"
      {...rest}
      className="g-anchor"
      tabIndex={-1}
      aria-hidden="true"
      style={{ left: at.x, top: at.y }}
    />
  );
}

function Question({ choice }: { readonly choice: Exclude<Choice, { kind: 'object' }> }) {
  const editor = useEditor();
  const graph = useGraph();
  const nameOf = (id: Id) => {
    const object = graph.object(id);
    return (object && titleOf(object)) ?? '';
  };
  const items: readonly MenuItem[] =
    choice.kind === 'between'
      ? [
          { kind: 'heading', label: graphTexts.connect(nameOf(choice.from), nameOf(choice.to)) },
          ...withLine(
            choice.options.map((option) => ({
              isLast: option.kind === 'interface',
              item: {
                kind: 'action',
                label: labelOfOption(option),
                icon: option.kind === 'interface' ? 'interface' : 'link',
                run: () => {
                  leave(editor.pickOption(option));
                },
              },
            })),
          ),
        ]
      : withLine(
          choice.choices.map((link) => ({
            isLast: link.kind === 'interface',
            item: {
              kind: 'action',
              label: labelOfChoice(link),
              icon: link.kind === 'interface' ? 'interface' : 'link',
              run: () => {
                editor.pickChoice(choice.from, choice.at, link);
              },
            },
          })),
        );
  return (
    <Menu
      open
      onOpenChange={(open) => {
        if (!open) editor.endChoice();
      }}
      items={items}
    >
      <Anchor at={choice.at} />
    </Menu>
  );
}

/** A new interface stands below a line, after all relations. */
function withLine(
  entries: readonly { readonly isLast: boolean; readonly item: MenuItem }[],
): readonly MenuItem[] {
  return entries.flatMap(({ isLast, item }, index) =>
    isLast && index > 0 ? [{ kind: 'separator' } as const, item] : [item],
  );
}

function labelOfRelation(relation: string): string {
  const texts: Readonly<Record<string, { readonly forward: string }>> = relationTexts;
  return (Object.hasOwn(texts, relation) ? texts[relation]?.forward : undefined) ?? relation;
}

const labelOfOption = (option: LinkOption): string =>
  option.kind === 'interface' ? graphTexts.newInterface : labelOfRelation(option.relation);

function labelOfChoice(link: LinkChoice): string {
  if (link.kind === 'interface') return graphTexts.newInterface;
  return link.kind === 'part-of' ? relationTexts.contains.backward : labelOfRelation(link.relation);
}

interface ObjectChoiceProps {
  readonly choice: Extract<Choice, { kind: 'object' }>;
  readonly recent: readonly Id[];
  readonly onPicked: (id: Id) => void;
}

function ObjectChoice({ choice, recent, onPicked }: ObjectChoiceProps) {
  const editor = useEditor();
  return (
    <Picker
      objects={choice.objects}
      placeholder={pickerTexts.allowed(typeOf(choice.objects))}
      recent={recent}
      onClose={editor.endChoice}
      onPick={(id) => {
        onPicked(id);
        leave(editor.pickObject(id));
      }}
    >
      <Anchor at={choice.at} />
    </Picker>
  );
}

/** The type that all of them have, or "object". */
function typeOf(objects: readonly ModelObject[]): string {
  const types = new Set(objects.map(({ type }) => type));
  const [only, ...others] = types;
  return only !== undefined && others.length === 0 ? only : 'object';
}
