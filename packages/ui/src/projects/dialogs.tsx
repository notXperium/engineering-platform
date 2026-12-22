// The dialogs about projects. Their texts stand word for word in
// docs/design.md, section 15.3.

import {
  createProjectTexts,
  diagnosticsTexts,
  moduleTexts,
  newerVersionTexts,
  removeProjectTexts,
  restoreBackupTexts,
  unsavedTexts,
} from '@platform/texts';
import { useState } from 'react';
import { useStore } from 'zustand';
import { Dialog } from '../components/dialog.tsx';
import { FormRow, TextField } from '../components/field.tsx';
import { Checkbox, RadioGroup } from '../components/toggles.tsx';
import { momentText } from '../fields/value-text.ts';
import { useApp, useAppState } from '../state/context.ts';
import { leave } from '../state/session.ts';
import { hideableModules, namedModules } from './modules.ts';
import type { ProjectsDialog } from './projects.ts';

/** The one that is open. While it fades out, it stays as it was. */
export function ProjectDialogs() {
  const { projects } = useApp();
  const dialog = useStore(projects.store, (state) => state.dialog);
  const [last, setLast] = useState(dialog);
  /** Each one begins with an empty form. */
  const [count, setCount] = useState(0);
  if (dialog !== undefined && dialog !== last) {
    setLast(dialog);
    setCount(count + 1);
  }
  return last && <OneDialog key={count} dialog={last} isOpen={dialog === last} />;
}

interface DialogProps<Kind extends ProjectsDialog['kind']> {
  readonly dialog: Extract<ProjectsDialog, { readonly kind: Kind }>;
  readonly isOpen: boolean;
}

function OneDialog({ dialog, isOpen }: DialogProps<ProjectsDialog['kind']>) {
  switch (dialog.kind) {
    case 'create':
      return <CreateDialog isOpen={isOpen} />;
    case 'restore':
      return <RestoreDialog dialog={dialog} isOpen={isOpen} />;
    case 'remove':
      return <RemoveDialog dialog={dialog} isOpen={isOpen} />;
    case 'newer-version':
      return <NewerVersionDialog dialog={dialog} isOpen={isOpen} />;
    case 'diagnostics':
      return <DiagnosticsDialog isOpen={isOpen} />;
    case 'unsaved':
      return <UnsavedDialog dialog={dialog} isOpen={isOpen} />;
  }
}

function CreateDialog({ isOpen }: { readonly isOpen: boolean }) {
  const { projects, moduleModels } = useApp();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const [error, setError] = useState<string>();
  const [isRunning, setIsRunning] = useState(false);
  const canHide = hideableModules(moduleModels);
  // Around a name, spaces are never meant.
  const title = name.trim();
  const create = async () => {
    setIsRunning(true);
    const refused = await projects.create({ title, description, hiddenModules: hidden });
    setIsRunning(false);
    setError(refused?.atTitle);
  };
  return (
    <Dialog
      open={isOpen}
      onClose={projects.closeDialog}
      title={createProjectTexts.title}
      size="md"
      action={{
        label: createProjectTexts.title,
        disabled: title === '',
        loading: isRunning,
        run: () => {
          leave(create());
        },
      }}
    >
      <TextField
        label={createProjectTexts.name}
        value={name}
        onEdit={(typed) => {
          setName(typed);
          setError(undefined);
        }}
        onCommit={setName}
        {...(error !== undefined && { error })}
      />
      <TextField
        label={createProjectTexts.description}
        kind="multiline"
        placeholder={createProjectTexts.descriptionHint}
        value={description}
        onEdit={setDescription}
        onCommit={setDescription}
      />
      <FormRow label={createProjectTexts.modules}>
        <div className="module-choice" role="group" aria-label={createProjectTexts.modules}>
          {namedModules(moduleModels).map((module) => (
            <div key={module} className="module-choice__row">
              <Checkbox
                label={moduleTexts[module]}
                checked={!hidden.includes(module)}
                disabled={!canHide.includes(module)}
                onChange={(isOn) => {
                  setHidden((now) =>
                    isOn ? now.filter((one) => one !== module) : [...now, module],
                  );
                }}
              />
              {!canHide.includes(module) && (
                <span className="module-choice__note">{createProjectTexts.alwaysOn}</span>
              )}
            </div>
          ))}
        </div>
      </FormRow>
    </Dialog>
  );
}

function RestoreDialog({ dialog, isOpen }: DialogProps<'restore'>) {
  const { projects } = useApp();
  // The list does not tell to which version an update led; it is always the newest one.
  const version = useAppState((state) => state.info?.formatVersion ?? 1);
  const { backups } = dialog.project;
  const [chosen, setChosen] = useState(backups[0]?.id ?? '');
  const [isRunning, setIsRunning] = useState(false);
  return (
    <Dialog
      open={isOpen}
      onClose={projects.closeDialog}
      title={restoreBackupTexts.title}
      action={{
        label: restoreBackupTexts.action,
        disabled: chosen === '',
        loading: isRunning,
        run: () => {
          setIsRunning(true);
          leave(projects.restore(dialog, chosen));
        },
      }}
    >
      <p>{restoreBackupTexts.hint}</p>
      <RadioGroup
        label={restoreBackupTexts.backups}
        value={chosen}
        onChange={setChosen}
        options={backups.map(({ id, time, reason, objectCount }) => ({
          value: id,
          label: momentText(time),
          hint: restoreBackupTexts.backup(reason, version, objectCount),
        }))}
      />
    </Dialog>
  );
}

function RemoveDialog({ dialog, isOpen }: DialogProps<'remove'>) {
  const { projects, system } = useApp();
  const { project } = dialog;
  const [choice, setChoice] = useState('list');
  const [isRunning, setIsRunning] = useState(false);
  return (
    <Dialog
      open={isOpen}
      onClose={projects.closeDialog}
      title={removeProjectTexts.title(project.name)}
      action={{
        label: removeProjectTexts.action,
        danger: true,
        loading: isRunning,
        run: () => {
          setIsRunning(true);
          leave(projects.remove(project, choice === 'files'));
        },
      }}
    >
      <RadioGroup
        label={removeProjectTexts.choice}
        value={choice}
        onChange={setChoice}
        options={[
          {
            value: 'list',
            label: removeProjectTexts.listOnly,
            hint: removeProjectTexts.listOnlyHint,
          },
          {
            value: 'files',
            label: removeProjectTexts.files(system),
            hint: removeProjectTexts.filesHint(system),
          },
        ]}
      />
    </Dialog>
  );
}

function NewerVersionDialog({ dialog, isOpen }: DialogProps<'newer-version'>) {
  const { projects } = useApp();
  return (
    <Dialog open={isOpen} onClose={projects.closeDialog} title={newerVersionTexts.title}>
      <p>{newerVersionTexts.text(dialog.name)}</p>
    </Dialog>
  );
}

function DiagnosticsDialog({ isOpen }: { readonly isOpen: boolean }) {
  const { projects } = useApp();
  const hasProject = useAppState(({ session }) => session !== undefined);
  const [includeProject, setIncludeProject] = useState(false);
  return (
    <Dialog
      open={isOpen}
      onClose={projects.closeDialog}
      title={diagnosticsTexts.title}
      action={{
        label: diagnosticsTexts.action,
        run: () => {
          projects.closeDialog();
          leave(projects.saveDiagnostics({ includeProject }));
        },
      }}
    >
      <p>{diagnosticsTexts.text}</p>
      {hasProject && (
        <Checkbox
          label={diagnosticsTexts.includeProject}
          checked={includeProject}
          onChange={setIncludeProject}
        />
      )}
    </Dialog>
  );
}

function UnsavedDialog({ dialog, isOpen }: DialogProps<'unsaved'>) {
  const { projects } = useApp();
  return (
    <Dialog
      open={isOpen}
      onClose={projects.closeDialog}
      title={unsavedTexts.title}
      action={{
        label: unsavedTexts.action,
        danger: true,
        run: () => {
          // The first answer counts; closing the dialog says "Cancel" as well.
          dialog.answer(true);
          projects.closeDialog();
        },
      }}
    >
      <p>{unsavedTexts.text(dialog.name)}</p>
    </Dialog>
  );
}
