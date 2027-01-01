import { appName } from './app-name.ts';
import { fieldName } from './fields.ts';
import { quoted, type TextParams, type Texts } from './text.ts';

/** docs/design.md, section 15.4: always the same sentence, only the reason differs. */
const damagedLine =
  (reason: string) =>
  ({ file, line }: TextParams): string =>
    `Line ${String(line)} of ${String(file)} ${reason}. It is kept unchanged and left out of the project.`;

/** "The field “Port” of a link": a link is no object that the finding could show. */
const fieldOf = ({ field, type, link }: TextParams): string => {
  const name = fieldName(String(field), type === undefined ? undefined : String(type));
  return `The field ${quoted(name)}${link === undefined ? '' : ' of a link'}`;
};

/** No command of this version can change these. */
const notEditable = new Set<unknown>([
  'key',
  'origin',
  'review',
  'phase',
  'phases',
  'currency',
  'counters',
]);

export const findingTexts = {
  'finding.damaged-line.not-an-object': damagedLine('could not be read'),
  'finding.damaged-line.unsupported-value': damagedLine('holds a value that can’t be read exactly'),
  'finding.damaged-line.invalid-id': damagedLine('has no valid ID'),
  'finding.damaged-line.foreign-type': damagedLine('has a type that does not belong in this file'),
  'finding.damaged-line.duplicate-id': damagedLine('repeats an ID that is already in use'),
  'finding.damaged-line.id-in-two-files': damagedLine('has an ID that another file uses as well'),
  'finding.damaged-line.missing-end': damagedLine('points to an object that does not exist'),
  'finding.damaged-line.forbidden-ends': damagedLine(
    'links two objects that this kind of link does not allow',
  ),
  'finding.damaged-line.same-ends': damagedLine('links an object to itself'),
  'finding.damaged-line.root-with-parent': damagedLine('gives the root element a parent'),
  'finding.damaged-line.duplicate-link': damagedLine('repeats a link that already exists'),
  'finding.damaged-line.too-many-incoming': damagedLine('gives an element a second parent'),
  'finding.damaged-line.cycle': damagedLine('links objects in a circle'),
  'finding.unknown-file': ({ file }) =>
    `The file ${String(file)} is unknown to this version. It is kept unchanged and left out of the project.`,
  'finding.root-replaced': 'The line of the root element was damaged. A replacement is in use.',
  'finding.faulty-field': (params) =>
    `${fieldOf(params)} has a value that does not fit. ${
      notEditable.has(params['field']) ? 'It is kept unchanged.' : 'Replace or clear it.'
    }`,
  'finding.unknown-field': (params) =>
    `${fieldOf(params)} is unknown to this version. It is kept unchanged.`,
  'finding.duplicate-key': ({ key }) => `The key ${String(key)} is used by more than one object.`,
  'finding.interface-ends': ({ count }) =>
    `This interface has ${count === 0 ? 'no ends yet' : 'only one end'}. An interface needs at least two.`,
  'finding.unplaced-element': 'Not placed in the structure yet.',
  'finding.path-too-long': ({ name }) =>
    `The path of ${quoted(name)} has more than 150 characters. Some programs on Windows can’t open it.`,
  'finding.file-missing': ({ name, path }) =>
    `${quoted(name)} is missing. It is no longer at ${String(path)}.`,
  'finding.file-unclear': ({ name }) => `${appName} is not sure which file ${quoted(name)} is.`,
  'finding.artifact-fields':
    'This file has a field that is missing or does not fit. It is kept unchanged.',
} as const satisfies Texts;

/** What can be done about a finding, where that is more than to show it (sections 10.9 and 15.4). */
export const findingActionTexts = {
  'resources.file-unclear': 'Choose file',
} as const;
