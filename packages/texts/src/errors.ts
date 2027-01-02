// Why something was refused (docs/design.md, section 15.3). Each text is a
// whole sentence that can stand below a field. It names what the user can do.

import { appName } from './app-name.ts';
import { fieldName } from './fields.ts';
import { moduleTexts } from './modules.ts';
import { relationTexts } from './relations.ts';
import { quoted, type TextParams, type Texts } from './text.ts';

const nameOfField = ({ field = '', type }: TextParams): string =>
  fieldName(String(field), type === undefined ? undefined : String(type));

const fieldIn = (params: TextParams): string => quoted(nameOfField(params));

const moduleName = ({ module = '' }: TextParams): string => {
  const known: Readonly<Record<string, string>> = moduleTexts;
  return quoted(Object.hasOwn(known, module) ? known[module] : module);
};

const relationName = ({ relation = '' }: TextParams): string => {
  const known: Readonly<Record<string, { readonly forward: string }>> = relationTexts;
  return quoted(Object.hasOwn(known, relation) ? known[relation]?.forward : relation);
};

/** `name` is the title of the object that the error is about; the caller adds it. */
const nameIn = ({ name }: TextParams): string =>
  name === undefined ? 'the element' : quoted(name);

const required = (params: TextParams): string => {
  const name = nameOfField(params);
  return name === 'Title' || name === 'Name'
    ? `A ${name.toLowerCase()} is required.`
    : `${quoted(name)} is required.`;
};

const doesNotFit = (params: TextParams): string => `The value of ${fieldIn(params)} does not fit.`;

/** What belongs in a field of this data type. */
const hints: Texts = {
  integer: ({ min }) =>
    `Enter a whole number${min === undefined ? '' : ` of ${String(min)} or more`}.`,
  number: 'Enter a number.',
  date: 'Enter a date like 2026-12-19.',
  datetime: 'Enter a date like 2026-12-19 14:05.',
};

const whatFits = (params: TextParams): string => {
  const { expected = '' } = params;
  const hint = (Object.hasOwn(hints, expected) ? hints[expected] : undefined) ?? doesNotFit;
  return typeof hint === 'string' ? hint : hint(params);
};

/** A control character has no picture, so it goes by its number. */
const characterIn = ({ character = '' }: TextParams): string => {
  const code = String(character).codePointAt(0) ?? 0;
  const isVisible = code > 0x20 && code !== 0x7f;
  return isVisible ? String(character) : `U+${code.toString(16).toUpperCase().padStart(4, '0')}`;
};

const invalidId = 'The ID is not valid.';
const rootStays = 'The root element can’t be deleted.';
const noSuchObject = 'The object does not exist.';
const notOpen = 'The project is no longer open. Open it again.';
const unexpected = `${appName} ran into an unexpected error.`;

export const errorTexts = {
  'error.open-project.missing-file': ({ file }) =>
    file === 'project.json'
      ? 'The project file is missing.'
      : `The file ${String(file)} is missing.`,
  'error.open-project.unreadable-file': ({ file }) =>
    `The ${file === 'project.json' ? 'project file' : `file ${String(file)}`} is not valid JSON.`,
  'error.open-project.invalid-project':
    'The project file has no valid format version, ID or root element.',
  'error.open-project.newer-format': `The project was saved with a newer version of ${appName}. Update ${appName} to open it.`,
  'error.open-project.older-format': 'The project has an older format and was not updated.',

  'error.invalid-input.not-json': doesNotFit,
  'error.invalid-input.missing': required,
  'error.invalid-input.wrong-type': doesNotFit,
  'error.invalid-input.wrong-value': doesNotFit,
  'error.invalid-input.invalid-id': invalidId,
  'error.invalid-input.unknown-field': (params) => `The field ${fieldIn(params)} does not exist.`,
  'error.invalid-input.nested-batch': 'A group of changes can’t contain another group.',
  'error.invalid-input.unknown-command': ({ command }) =>
    `The command ${quoted(command)} does not exist.`,
  // The path of a file (01-datenschema.md, section 7.9)
  'error.invalid-input.path-outside': 'The file must be in the files folder of the project.',
  'error.invalid-input.path-not-normal':
    'The name uses characters in a form that does not work on every computer. Rename the file or its folder.',
  'error.invalid-input.path-empty-name': 'The path has a folder or a file without a name.',
  'error.invalid-input.path-relative': ({ name }) =>
    `The name ${quoted(name)} is not possible. Choose another one.`,
  'error.invalid-input.path-forbidden-character': (params) =>
    `The name ${quoted(params['name'])} has the character ${quoted(characterIn(params))}, which does not work on Windows. Choose another one.`,
  'error.invalid-input.path-space-at-edge': ({ name }) =>
    `The name ${quoted(name)} starts or ends with a space. Choose another one.`,
  'error.invalid-input.path-dot-at-end': ({ name }) =>
    `The name ${quoted(name)} ends with a period. Choose another one.`,
  'error.invalid-input.path-reserved-name': ({ name }) =>
    `The name ${quoted(name)} is reserved on Windows. Choose another one.`,
  'error.invalid-input.path-name-too-long': 'The name is too long. Choose a shorter one.',
  'error.invalid-input.wrong-address': 'Enter an address that starts with https:// or http://.',

  'error.read-only.managed-field': (params) =>
    `The field ${fieldIn(params)} can’t be changed here.`,

  'error.not-found.object': noSuchObject,
  'error.not-found.link': 'The link does not exist.',

  'error.constraint.required': required,
  'error.constraint.wrong-type': whatFits,
  'error.constraint.wrong-form': (params) =>
    params['expected'] === 'string'
      ? 'Use one line without spaces at the start or the end.'
      : whatFits(params),
  'error.constraint.too-long': ({ max }) => `Use ${String(max)} characters or fewer.`,
  'error.constraint.too-small': whatFits,
  'error.constraint.unknown-choice': 'Choose one of the values in the list.',
  'error.constraint.unknown-subfield': doesNotFit,
  'error.constraint.unknown-phase': 'This phase does not exist in the project. Choose another one.',
  'error.constraint.unknown-metric': 'This metric does not exist. Choose another one.',
  'error.constraint.wrong-unit': (params) =>
    `The unit does not belong to ${fieldIn(params)}. Choose another one.`,
  'error.constraint.not-allowed': (params) =>
    `Objects of this type have no field ${fieldIn(params)}.`,
  'error.constraint.missing-object': (params) =>
    `The object in ${fieldIn(params)} does not exist. Choose another one.`,
  'error.constraint.missing-object-of-entry': (params) =>
    `An object in ${fieldIn(params)} does not exist.`,
  'error.constraint.unknown-field': (params) => `The field ${fieldIn(params)} does not exist.`,

  'error.constraint.missing-end': 'The link points to an object that does not exist.',
  'error.constraint.forbidden-ends': (params) =>
    `The link ${relationName(params)} is not possible between these objects.`,
  'error.constraint.same-ends': 'An object can’t be linked to itself. Choose another one.',
  'error.constraint.root-with-parent': 'The root element can’t have a parent element.',
  'error.constraint.duplicate-link': (params) =>
    `The link ${relationName(params)} already exists between these objects.`,
  'error.constraint.too-many-incoming': 'The element already has a parent element.',
  'error.constraint.cycle': (params) => `The link ${relationName(params)} would close a circle.`,

  'error.constraint.invalid-id': invalidId,
  'error.constraint.id-taken': 'The ID is already in use.',
  'error.constraint.type-changed': 'The type of an object can’t be changed.',
  'error.constraint.duplicate-key': ({ key }) => `The key ${String(key)} is already in use.`,
  'error.constraint.nested-too-deep': 'The value is nested too deeply to be saved.',
  'error.constraint.unknown-type': ({ type }) => `The type ${quoted(type)} does not exist.`,
  'error.constraint.missing-root': rootStays,
  'error.constraint.root-element': rootStays,
  'error.constraint.has-children': ({ count }) =>
    count === 1
      ? 'The element has 1 child element. Move or delete it first.'
      : `The element has ${String(count)} child elements. Move or delete them first.`,
  'error.constraint.variant-in-use':
    'The variant is still in use. Remove it from all objects and links first.',
  'error.constraint.no-graph-view': 'Positions exist only in a graph. Choose another view.',
  'error.constraint.unknown-module': (params) =>
    `The module ${moduleName(params)} does not exist in this version.`,
  'error.constraint.module-not-hideable': (params) =>
    `The module ${moduleName(params)} can’t be hidden.`,
  'error.constraint.nothing-to-undo': 'There is nothing to undo.',
  'error.constraint.nothing-to-redo': 'There is nothing to redo.',
  'error.constraint.not-an-element': 'This works only with elements. Choose an element.',
  'error.constraint.into-itself': (params) => `Can’t move ${nameIn(params)} into itself.`,
  'error.constraint.into-own-child': (params) =>
    `Can’t move ${nameIn(params)} into one of its own child elements.`,
  'error.constraint.not-a-file': 'This works only with files. Choose a file.',
  'error.constraint.not-a-web-link': 'This works only with web links. Choose a web link.',

  'error.conflict.field-changed': (params) => {
    const name = nameOfField(params);
    const isShort = name === 'Title' || name === 'Name';
    const what = isShort ? name.toLowerCase() : `field ${quoted(name)}`;
    return `The ${what} was changed in the meantime.`;
  },
  'error.conflict.record-changed': ({ link }) =>
    `The ${link === undefined ? 'object' : 'link'} was changed in the meantime.`,
  'error.conflict.record-missing': ({ link }) =>
    `The ${link === undefined ? 'object' : 'link'} was deleted in the meantime.`,
  'error.conflict.record-exists': ({ link }) =>
    `The ${link === undefined ? 'object' : 'link'} exists already.`,

  'error.internal': unexpected,

  // The service and its protocol
  'error.not-found.method': ({ method }) => `The request ${quoted(method)} does not exist.`,
  'error.not-found.session': notOpen,
  'error.not-found.file':
    'Can’t show the file: it is no longer in the project folder. Show the folder instead.',
  'error.conflict.outdated': 'The project was changed in the meantime. Try again.',
  'error.conflict.unsaved-changes':
    'Can’t close the project: the last changes could not be written. Check that the disk is not full and that no other program uses the project files.',
  'error.internal.trash-failed': 'Can’t move the project files to the trash. Nothing was changed.',
  'error.internal.reveal-failed':
    'Can’t show the project files: the system did not open the folder. Try again.',
  'error.internal.diagnostics-failed':
    'Can’t save the diagnostics file: it could not be written there. Choose another place.',
  'error.internal.connection-closed': `The background service has stopped. Start ${appName} again.`,

  // The files of the user
  'error.internal.files-unavailable': `Can’t use the files of the project: they are not available. Start ${appName} again.`,
  'error.internal.files-not-readable':
    'Can’t read the files of the project: their folder does not answer. Check that its disk is connected.',
  'error.internal.files-failed':
    'Can’t use the file: it could not be read or written. Check that its disk is connected.',
  'error.internal.disk-full':
    'Can’t save the files: the disk is full. Free some space and try again.',
  'error.internal.not-permitted':
    'Can’t change the files: the system does not allow it. Check who may write to the file and its folder.',
  'error.internal.file-trash-failed': ({ name }) =>
    `Can’t move ${quoted(name)} to the trash: the system did not take it. Check that no other program uses it.`,
  'error.internal.open-failed':
    'Can’t open the file: the system found no way to open it. Show it in its folder instead.',
  'error.internal.file-reveal-failed':
    'Can’t show the file: the system did not open the folder. Try again.',
  'error.internal.copy-path-failed': 'Can’t copy the path: the system did not take it. Try again.',
  'error.internal.choose-failed':
    'Can’t use what was chosen: the system did not hand it over. Try again.',
  'error.not-found.project-file': ({ name }) =>
    `Can’t use ${quoted(name)}: it is no longer in the files of the project. Choose another one.`,
  'error.not-found.source-file': ({ name }) =>
    `Can’t add ${quoted(name)}: it is no longer there. Choose the files again.`,
  'error.not-found.selection':
    'Can’t add the files: they are no longer selected. Choose them again.',
  'error.constraint.name-taken': ({ name }) =>
    `Can’t use the name ${quoted(name)}: it is already taken there. Choose another name or folder.`,
  'error.constraint.twin-names': ({ name }) =>
    `Can’t use ${quoted(name)}: two files have this name. Rename one of them outside ${appName}.`,
  'error.constraint.folder-into-itself': ({ name }) =>
    `Can’t move ${quoted(name)} into itself. Choose another folder.`,
  'error.constraint.name-not-possible': ({ name }) =>
    `Can’t use the name ${quoted(name)}: ${appName} leaves out files and folders with such names. Choose another one.`,
  'error.constraint.file-name-not-allowed': ({ name }) =>
    `Can’t add ${quoted(name)}: some systems don’t allow this name. Rename the file first.`,
  'error.constraint.source-not-readable': ({ name }) =>
    `Can’t add ${quoted(name)}: it can’t be read. Check that no other program uses it.`,
  'error.conflict.file-in-use':
    'Can’t change the file: another program is using it. Close it there and try again.',
  'error.conflict.file-unfinished': ({ name }) =>
    `Can’t add ${quoted(name)}: it is still being written. Try again in a moment.`,
  'error.conflict.adding-cancelled': 'Adding the files was stopped. Nothing was added.',
  'error.conflict.file-changed':
    'Can’t continue: the files were changed in the meantime. Check them and choose again.',

  // The files of the project
  'error.store.disk-failed':
    'The project files could not be read or written. Check that the disk is not full and that no other program uses them.',
  'error.store.migration-failed': ({ version, backup }) =>
    `The update to format version ${String(version)} failed. Nothing was changed. The files from before are in the backup ${quoted(backup)}.`,
  'error.store.duplicate-project':
    'Another folder holds the same project. Only the project in that folder can be opened.',
  'error.store.linked-folder':
    'A folder of the project is only a link to another folder. Put the real folder in its place to open the project.',
  'error.store.linked-file':
    'A file of the project is only a link to another file. Put the real file in its place to open the project.',
  'error.store.unknown-project': 'The project was not found on this computer.',
  'error.store.unknown-backup': 'The backup was not found. Choose another one.',
  'error.store.project-in-use': `This project is already open in another window of ${appName}.`,
  'error.store.project-not-open': notOpen,
  'error.store.changed-outside': `This project was changed outside ${appName}. Nothing was written.`,
  'error.store.invalid-name': 'The name of a file or a setting is not valid.',
  'error.store.project-exists': 'This project already exists on this computer.',
  'error.store.unexpected': unexpected,
} as const satisfies Texts;
