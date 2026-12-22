// How elements, functions and interfaces look in the inspector (docs/design.md,
// 11.5, 13 and 17.4). The frame does not know them.

import type { LinkLook, StateLook, Suggestions } from '@platform/extension-api/ui';
import { STRUCTURE_RELATION, type Id } from '@platform/core/model';
import { graphCommands } from './graph-commands.ts';
import { stateTexts, suggestionTexts } from '@platform/texts';

const role = 'props.role';

export const links: readonly LinkLook[] = [
  {
    relation: STRUCTURE_RELATION,
    direction: 'in',
    order: 10,
    // An element stands in one other element at most: "Part of" puts it somewhere else.
    move: (id: Id, parent: Id | null) => graphCommands.move({ id, parent }),
  },
  { relation: STRUCTURE_RELATION, direction: 'out', order: 20 },
  { relation: 'connects', direction: 'out', order: 30, wantedBy: ['interface'], detail: role },
  { relation: 'connects', direction: 'in', order: 40, detail: role },
  { relation: 'runs-on', direction: 'out', order: 50 },
  { relation: 'runs-on', direction: 'in', order: 60 },
  { relation: 'realizes', direction: 'out', order: 70 },
  { relation: 'realizes', direction: 'in', order: 80, wantedBy: ['function'] },
];

export const states: readonly StateLook[] = [
  {
    rule: 'architecture.unplaced-elements',
    tone: 'neutral',
    icon: 'unplaced',
    word: stateTexts.notPlaced,
  },
  {
    rule: 'architecture.interface-ends',
    tone: 'attention',
    icon: 'warning',
    word: stateTexts.incomplete,
  },
];

export const suggestions: readonly Suggestions[] = [
  { type: 'element', path: 'props.label', values: suggestionTexts.label },
  { type: 'connects', path: role, values: suggestionTexts.role },
];
