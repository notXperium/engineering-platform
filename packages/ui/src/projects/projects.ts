// The projects on this computer: the list, what is done to one of them, and
// which dialog about them is open. It is there with and without an open project.

import type { CommandError, ProjectEntry } from '@platform/protocol';
import {
  defaultNameTexts,
  diagnosticsTexts,
  phaseTexts,
  projectIsOpenText,
  removeProjectTexts,
  restoreBackupTexts,
  type System,
} from '@platform/texts';
import { createStore, type StoreApi } from 'zustand/vanilla';
import { momentText } from '../fields/value-text.ts';
import { refText } from '../messages/message-text.ts';
import type { Messages } from '../messages/messages.ts';
import type { ServiceClient } from '../service-client.ts';
import type { App } from '../state/app.ts';

export type Problem = NonNullable<ProjectEntry['problem']>;

/** At most one at a time: never a dialog over a dialog (docs/design.md, 8.12). */
export type ProjectsDialog =
  | { readonly kind: 'create' }
  | {
      readonly kind: 'restore';
      readonly project: ProjectEntry;
      /** It is the open one: it is closed before, and opened again after. */
      readonly isOpen: boolean;
    }
  | { readonly kind: 'remove'; readonly project: ProjectEntry }
  | { readonly kind: 'newer-version'; readonly name: string }
  | { readonly kind: 'diagnostics' }
  | {
      readonly kind: 'unsaved';
      readonly name: string;
      readonly answer: (isDiscarded: boolean) => void;
    };

export interface ProjectsState {
  /** Missing until the service has answered for the first time. */
  readonly list: readonly ProjectEntry[] | undefined;
  /** Why the last try to open a project failed, if the list does not know it. */
  readonly failed: { readonly id: string; readonly message: Problem['message'] } | undefined;
  readonly opening: string | undefined;
  readonly dialog: ProjectsDialog | undefined;
}

export interface NewProject {
  readonly title: string;
  readonly description: string;
  readonly hiddenModules: readonly string[];
}

export interface Projects {
  readonly store: StoreApi<ProjectsState>;
  readonly refresh: () => Promise<void>;
  /** Opens a dialog. An open question counts as answered with "Cancel". */
  readonly show: (dialog: ProjectsDialog) => void;
  /** Cancel, the cross and Escape */
  readonly closeDialog: () => void;
  /** Opens it and says why if that fails: in its row, or in a dialog. */
  readonly open: (projectId: string) => Promise<void>;
  /** Creates it and opens it. The reason comes back if the name does not fit. */
  readonly create: (project: NewProject) => Promise<{ readonly atTitle: string } | undefined>;
  readonly reveal: (projectId: string) => Promise<void>;
  readonly remove: (project: ProjectEntry, deleteFiles: boolean) => Promise<void>;
  /** Asks which backup of the open project to go back to. */
  readonly offerBackups: (projectId: string) => Promise<void>;
  readonly restore: (
    dialog: Extract<ProjectsDialog, { kind: 'restore' }>,
    backupId: string,
  ) => Promise<void>;
  readonly saveDiagnostics: (options: { readonly includeProject: boolean }) => Promise<void>;
  readonly askToDiscard: (name: string) => Promise<boolean>;
  readonly isAsking: () => boolean;
}

export interface ProjectsOptions {
  readonly client: ServiceClient;
  readonly messages: Messages;
  readonly system: System;
  /** Only known once the application has been put together. */
  readonly app: () => App;
}

const IN_USE = 'error.store.project-in-use';

export function createProjects({ client, messages, system, app }: ProjectsOptions): Projects {
  const store = createStore<ProjectsState>(() => ({
    list: undefined,
    failed: undefined,
    opening: undefined,
    dialog: undefined,
  }));

  const show = (dialog: ProjectsDialog | undefined) => {
    const before = store.getState().dialog;
    store.setState({ dialog });
    if (before?.kind === 'unsaved') before.answer(false);
  };

  const refresh = async () => {
    const answer = await client.call('projects.list', null);
    if (answer.ok) store.setState({ list: answer.result, failed: undefined });
    else messages.refused(answer.error);
  };
  const entryOf = (id: string) => store.getState().list?.find((entry) => entry.id === id);

  const open = async (id: string) => {
    if (store.getState().opening !== undefined) return;
    const isOpenAlready = app().store.getState().session?.projectId === id;
    store.setState({ opening: id, failed: undefined });
    const opened = await app().openProject(id);
    store.setState({ opening: undefined });
    if (opened.ok) {
      // It is open behind the list.
      if (isOpenAlready) app().openArea('system');
      // The user has kept the project before; the list may know a new one.
      else if (opened.session.projectId !== id) await refresh();
      return;
    }
    await explain(id, opened.error);
  };
  const explain = async (id: string, error: CommandError) => {
    await refresh();
    const entry = entryOf(id);
    if (error.message.key === 'error.open-project.newer-format') {
      show({ kind: 'newer-version', name: entry?.name ?? '' });
    } else if (!entry || isMistake(error)) messages.refused(error);
    else if (!entry.problem) store.setState({ failed: { id, message: error.message } });
  };

  /** "Can’t remove “Tangara”: …" */
  const refuse = (error: CommandError, sentence: (reason: string) => string) => {
    const { key } = error.message;
    if (key === IN_USE) messages.toast({ kind: 'refusal', text: sentence(projectIsOpenText) });
    else if (key === 'error.internal.trash-failed') {
      messages.toast({ kind: 'refusal', text: removeProjectTexts.trashFailed(system) });
    } else messages.refused(error, { sentence });
  };

  return {
    store,
    refresh,
    show,
    closeDialog: () => {
      show(undefined);
    },
    open,
    create: async ({ title, description, hiddenModules }) => {
      const answer = await client.call('projects.create', {
        title,
        ...(description !== '' && { description }),
        ...(hiddenModules.length > 0 && { modules: { hidden: hiddenModules } }),
        viewTitle: defaultNameTexts.firstGraph,
        // Its keys are the phases a project starts with, in their order: the
        // user interface knows no module, so not the list in "kernel" either.
        phases: Object.entries(phaseTexts).map(([id, name]) => ({ id, title: name })),
      });
      if (!answer.ok) {
        const issue = answer.error.issues?.find(({ path }) => path === 'title');
        if (issue) return { atTitle: refText(issue.message, { type: 'project' }) };
        show(undefined);
        messages.refused(answer.error);
        return undefined;
      }
      show(undefined);
      await open(answer.result.projectId);
      return undefined;
    },
    reveal: async (projectId) => {
      const answer = await client.call('projects.reveal', { projectId });
      if (!answer.ok) messages.refused(answer.error);
    },
    remove: async ({ id, name }, deleteFiles) => {
      const answer = await client.call('projects.remove', {
        projectId: id,
        ...(deleteFiles && { deleteFiles }),
      });
      show(undefined);
      if (!answer.ok) refuse(answer.error, removeProjectTexts.cannot(name));
      await refresh();
    },
    offerBackups: async (projectId) => {
      await refresh();
      const project = entryOf(projectId);
      if (!project) return;
      if (project.backups.length > 0) show({ kind: 'restore', project, isOpen: true });
      else {
        const text = restoreBackupTexts.cannot(restoreBackupTexts.none);
        messages.toast({ kind: 'refusal', text });
      }
    },
    restore: async ({ project, isOpen }, backupId) => {
      if (isOpen) {
        show(undefined);
        if (!(await app().closeProject())) return;
      }
      const projectId = project.id;
      const answer = await client.call('projects.restoreBackup', { projectId, backupId });
      show(undefined);
      if (answer.ok) {
        const time = project.backups.find(({ id }) => id === backupId)?.time ?? '';
        const [day = ''] = momentText(time).split(' ');
        messages.toast({ kind: 'success', text: restoreBackupTexts.restored(day) });
      } else refuse(answer.error, restoreBackupTexts.cannot);
      if (isOpen) await open(projectId);
      else await refresh();
    },
    saveDiagnostics: async ({ includeProject }) => {
      const sessionId = app().store.getState().session?.sessionId;
      const answer = await client.call(
        'app.saveDiagnostics',
        includeProject && sessionId !== undefined ? { sessionId, includeProject } : {},
      );
      if (!answer.ok) messages.refused(answer.error);
      // Not saved: the user has cancelled in the dialog of the system.
      else if (answer.result.saved) {
        messages.toast({ kind: 'success', text: diagnosticsTexts.saved });
      }
    },
    askToDiscard: (name) =>
      new Promise((resolve) => {
        messages.closeUnexpected();
        show({ kind: 'unsaved', name, answer: resolve });
      }),
    isAsking: () => store.getState().dialog?.kind === 'unsaved',
  };
}

/** Nobody foresaw it, so the row of the project is no place for it. */
function isMistake({ code, message: { key } }: CommandError): boolean {
  return (
    code === 'internal' && (key.startsWith('error.internal') || key === 'error.store.unexpected')
  );
}

/** These say nothing of damage: another window has the project, or a link keeps it shut. */
const withoutDamage: ReadonlySet<string> = new Set([
  IN_USE,
  'error.store.linked-folder',
  'error.store.linked-file',
]);

/** Whether going back to a backup can help. Otherwise it is refused for the same reason. */
export const canRestore = ({ key }: Problem['message']): boolean => !withoutDamage.has(key);
