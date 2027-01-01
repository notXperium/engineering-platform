import { countOf, typeInText } from './object-types.ts';
import type { Texts } from './text.ts';

const graphSteps: Readonly<Record<string, string>> = {
  collapse: 'Collapse subsystem',
  expand: 'Expand subsystem',
  resize: 'Resize box',
  arrange: 'Arrange graph',
};

/** What a step did, after "Undo:" and "Redo:" (docs/design.md, section 17.6). */
export const commandTexts = {
  'command.project.update': 'Edit project',
  'command.project.rename': 'Rename project',
  'command.project.set-modules': 'Change modules',
  'command.object.create': ({ type }) => `Create ${typeInText(type)}`,
  /** `count`: a change of several objects at once, "Edit 3 elements". */
  'command.object.update': ({ type, count = 1 }) =>
    `Edit ${count === 1 ? typeInText(type) : countOf(type, count)}`,
  'command.object.rename': ({ type }) => `Rename ${typeInText(type)}`,
  'command.object.change-status': 'Change status',
  'command.object.delete': ({ type, count = 1 }) =>
    `Delete ${count === 1 ? typeInText(type) : countOf(type, count)}`,
  'command.link.create': ({ count = 1 }) =>
    count === 1 ? 'Create link' : `Create ${String(count)} links`,
  'command.link.update': 'Edit link',
  'command.link.delete': ({ count = 1 }) =>
    count === 1 ? 'Delete link' : `Delete ${String(count)} links`,
  /** `step`: what the user did in the graph, where the window knows it better. */
  'command.view.set-nodes': ({ step = '' }) =>
    (Object.hasOwn(graphSteps, step) ? graphSteps[step] : undefined) ?? 'Move in graph',
  'command.note.create': 'Create note',
  'command.element.create': 'Create element',
  'command.element.move': 'Move element',
  'command.element.delete': 'Delete element',
  'command.interface.connect': 'Connect elements',
  'command.requirement.derive': 'Derive requirement',
  /** `count`: several files at once, "Add 14 files". */
  'command.artifact.register': ({ count = 1 }) =>
    count === 1 ? 'Add file' : `Add ${String(count)} files`,
  'command.artifact.add-reference': 'Add web link',
  'command.artifact.update-reference': 'Edit web link',
  'command.artifact.rename-reference': 'Rename web link',
  'command.artifact.move': 'Move file',
  'command.artifact.rename': 'Rename file',
  'command.artifact.update-from-disk': 'Update file',
  'command.batch': 'Several changes',
} as const satisfies Texts;
