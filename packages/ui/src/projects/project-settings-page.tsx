import { titleOf } from '@platform/core/model';
import { moduleTexts, settingsTexts, valueTexts } from '@platform/texts';
import { useEffect, useRef, useState } from 'react';
import { TextField } from '../components/field.tsx';
import { Switch } from '../components/toggles.tsx';
import { useApp, useSession, useSessionState } from '../state/context.ts';
import { leave } from '../state/session.ts';
import { hideableModules, namedModules } from './modules.ts';
import { SettingsFrame, SettingsRow, SettingsSection } from './settings.tsx';

/** Name, description and modules of the open project (docs/design.md, 7.6). */
export function ProjectSettingsPage() {
  return (
    <SettingsFrame>
      <SettingsSection title={settingsTexts.general}>
        <SettingsRow label={settingsTexts.name}>
          <ProjectText field="title" label={settingsTexts.name} />
        </SettingsRow>
        <SettingsRow label={settingsTexts.description}>
          <ProjectText field="description" label={settingsTexts.description} />
        </SettingsRow>
      </SettingsSection>
      <Modules />
    </SettingsFrame>
  );
}

interface ProjectTextProps {
  readonly field: 'title' | 'description';
  readonly label: string;
}

/** A text of the project. It is saved when the user is done with it. */
function ProjectText({ field, label }: ProjectTextProps) {
  const { messages } = useApp();
  const session = useSession();
  const value = useSessionState(({ graph: { project } }) =>
    field === 'title' ? (titleOf(project) ?? '') : textOf(project[field]),
  );
  const [error, setError] = useState<string>();
  /** Typed, and not handed over yet. */
  const draft = useRef<string>(undefined);
  const isGone = useRef(false);

  const save = async (typed: string) => {
    draft.current = undefined;
    // Around a name, spaces are never meant.
    const next = field === 'title' ? typed.trim() : typed;
    if (next === value) return;
    const outcome = await session.execute('project.update', { [field]: next }, [field]);
    const reason = outcome.ok ? undefined : outcome.atFields[field];
    if (reason === undefined) return;
    if (!isGone.current) setError(reason);
    // Its field is no longer there to say it.
    else messages.toast({ kind: 'refusal', text: valueTexts.notChanged(label, reason) });
  };

  const latest = useRef(save);
  useEffect(() => {
    latest.current = save;
  });
  // The tab can be closed while the user types (docs/design.md, 8.3).
  useEffect(() => {
    isGone.current = false;
    return () => {
      isGone.current = true;
      if (draft.current !== undefined) leave(latest.current(draft.current));
    };
  }, []);

  return (
    <TextField
      label={label}
      hideLabel
      kind={field === 'title' ? 'text' : 'multiline'}
      value={value}
      onEdit={(typed) => {
        draft.current = typed;
        setError(undefined);
      }}
      onCommit={(typed) => {
        leave(save(typed));
      }}
      {...(error !== undefined && { error })}
    />
  );
}

const textOf = (value: unknown): string => (typeof value === 'string' ? value : '');

function Modules() {
  const { moduleModels } = useApp();
  const session = useSession();
  const { isModuleVisible } = useSessionState((state) => state.visible);
  const hidden = useSessionState((state) => state.graph.project.modules);
  const canHide = hideableModules(moduleModels);
  const set = (module: string, isVisible: boolean) => {
    // What else stands in the list stays: a newer version may know those modules.
    const others = namesIn(hidden).filter((one) => one !== module);
    const next = isVisible ? others : [...others, module];
    leave(session.execute('project.setModules', { hidden: next }).then(() => undefined));
  };
  return (
    <SettingsSection title={settingsTexts.modules} hint={settingsTexts.modulesHint}>
      {namedModules(moduleModels).map((module) => (
        <SettingsRow key={module} label={moduleTexts[module]}>
          <div className="settings__switch">
            <Switch
              label={moduleTexts[module]}
              checked={isModuleVisible(module)}
              disabled={!canHide.includes(module)}
              onChange={(isOn) => {
                set(module, isOn);
              }}
            />
            {!canHide.includes(module) && (
              <span className="settings__note">{settingsTexts.alwaysOn}</span>
            )}
          </div>
        </SettingsRow>
      ))}
    </SettingsSection>
  );
}

function namesIn(modules: unknown): readonly string[] {
  const list = (modules as { readonly hidden?: unknown } | null | undefined)?.hidden;
  return Array.isArray(list)
    ? (list as readonly unknown[]).filter((name) => typeof name === 'string')
    : [];
}
