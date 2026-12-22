// What the application says by itself: toasts, banners and the dialog for an
// unexpected error (docs/design.md, sections 15.3 and 15.5).

import { appName } from './app-name.ts';
import { quoted } from './text.ts';

/** A sentence as the second half of another one: "The title …" becomes "the title …". */
function insideSentence(sentence: string): string {
  const [word = ''] = sentence.split(' ');
  return word === appName ? sentence : sentence.charAt(0).toLowerCase() + sentence.slice(1);
}

/** "Can’t ‹action›: ‹reason›." The reason is a sentence of its own. */
export const refused = (action: string) => (reason: string) =>
  `Can’t ${action}: ${insideSentence(reason)}`;

export const noticeTexts = {
  undid: (step: string) => `Undid: ${step}`,
  redid: (step: string) => `Redid: ${step}`,
  cannotUndo: refused('undo'),
  cannotRedo: refused('redo'),
  cannotBackUp: refused('make the daily backup'),
  /** The user wanted to have it written now ("Try again"). */
  cannotSave: refused('save the project'),
  cannotClose: (name: string) => refused(`close ${quoted(name)}`),

  saveFailed: 'The project file could not be written. Your changes are kept in memory.',
  reloaded: `This project was changed outside ${appName}. The newer state is loaded.`,
  /** A line that was set aside as damaged counts again after a change (17.1). */
  lineBack:
    'A damaged line is valid again and part of the project. Earlier steps can’t be undone. Review lists the lines that are still damaged.',
  skipped: (skipped: number, total: number) =>
    `${String(skipped)} of your last ${String(total)} changes could not be applied to the newer state.`,
  showDetails: 'Show details',

  unexpectedTitle: 'Something went wrong',
  unexpected: `${appName} ran into an unexpected error. Your project is saved up to your last change.`,
  diagnosticsHelp:
    'A diagnostics file helps to find the cause. It contains no project content unless you tick the box.',
  includeProject: 'Include the project content',
} as const;
