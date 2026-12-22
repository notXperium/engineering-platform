import type { ProjectEntry } from '@platform/protocol';
import { createProjectTexts, projectListTexts, pageTexts, revealFileTexts } from '@platform/texts';
import { useEffect, useMemo } from 'react';
import { useStore } from 'zustand';
import { Button, IconButton } from '../components/button.tsx';
import { EmptyState } from '../components/empty-state.tsx';
import { Menu, type MenuItem } from '../components/menu.tsx';
import { Status } from '../components/status.tsx';
import { Shortened } from '../components/tooltip.tsx';
import { Waiting } from '../components/waiting.tsx';
import { momentText, numberText } from '../fields/value-text.ts';
import { refText } from '../messages/message-text.ts';
import type { App } from '../state/app.ts';
import { useApp } from '../state/context.ts';
import { leave } from '../state/session.ts';
import { ListTable, type ListColumn } from '../table/list-table.tsx';
import { canRestore, type Problem } from './projects.ts';

interface Row {
  readonly project: ProjectEntry;
  /** Why it does not open: as the list says, or as the last try has shown. */
  readonly problem: Problem['message'] | undefined;
  readonly isOpening: boolean;
}

/** In pixels, from the approved sketch (docs/skizzen/v0.1a/02a-projektliste.html). */
const widths = { opened: 160, objects: 90, actions: 460 } as const;

/** The list of the projects on this computer (docs/design.md, 7.7). */
export function ProjectsPage() {
  const app = useApp();
  const { projects } = app;
  const list = useStore(projects.store, (state) => state.list);
  const failed = useStore(projects.store, (state) => state.failed);
  const opening = useStore(projects.store, (state) => state.opening);
  useEffect(() => {
    leave(projects.refresh());
  }, [projects]);

  const rows = useMemo(
    () =>
      (list ?? []).map((project) => ({
        project,
        problem: failed?.id === project.id ? failed.message : project.problem?.message,
        isOpening: opening === project.id,
      })),
    [list, failed, opening],
  );
  const columns = useMemo(() => columnsOf(app), [app]);
  const create = (
    <Button
      kind="primary"
      icon="add"
      label={createProjectTexts.title}
      onClick={() => app.actions.run('project.new')}
    />
  );

  return (
    <div className="page">
      <div className="page__head">
        <h1 className="page__title">{pageTexts['page.projects']}</h1>
        {/* The empty state has the one button that is blue. */}
        {rows.length > 0 && create}
      </div>
      {list === undefined ? (
        <div className="page__waiting">
          <Waiting word={projectListTexts.loading} />
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          icon="projects"
          title={projectListTexts.empty}
          text={projectListTexts.emptyHint}
          action={create}
        />
      ) : (
        <div className="page__list">
          <ListTable
            label={pageTexts['page.projects']}
            items={rows}
            idOf={({ project }) => project.id}
            columns={columns}
            sort={{ column: 'opened', dir: 'desc' }}
            onOpen={({ project }) => {
              leave(projects.open(project.id));
            }}
            menuFor={(row) => [
              {
                kind: 'action',
                label: projectListTexts.open,
                run: () => {
                  leave(projects.open(row.project.id));
                },
              },
              { kind: 'separator' },
              ...menuOf(app, row),
            ]}
          />
        </div>
      )}
    </div>
  );
}

function columnsOf(app: App): readonly ListColumn<Row>[] {
  return [
    {
      id: 'name',
      label: projectListTexts.name,
      width: 'rest',
      content: ({ project }) => <Shortened className="project-name" text={project.name} />,
      sortBy: ({ project }) => project.name,
    },
    {
      id: 'opened',
      label: projectListTexts.lastOpened,
      width: widths.opened,
      content: ({ project: { lastOpened } }) => lastOpened !== undefined && momentText(lastOpened),
      sortBy: ({ project }) => project.lastOpened,
    },
    {
      id: 'objects',
      label: projectListTexts.objects,
      align: 'end',
      width: widths.objects,
      content: (row) =>
        row.problem ? (
          <ProblemOf row={row} problem={row.problem} />
        ) : (
          row.project.objectCount !== undefined && numberText(row.project.objectCount)
        ),
      sortBy: ({ project }) => project.objectCount,
    },
    {
      id: 'actions',
      align: 'end',
      width: widths.actions,
      onlyActive: true,
      content: (row) =>
        !row.problem && (
          <>
            <Button
              small
              label={projectListTexts.open}
              loading={row.isOpening}
              onClick={() => {
                leave(app.projects.open(row.project.id));
              }}
            />
            <MoreButton row={row} />
          </>
        ),
    },
  ];
}

/** In the place of the number and the actions: that it does not open, why, and what helps. */
function ProblemOf({ row, problem }: { readonly row: Row; readonly problem: Problem['message'] }) {
  const { projects } = useApp();
  const { project } = row;
  return (
    <div className="project-problem">
      <Status tone="negative" icon="problem" word={projectListTexts.cannotOpen} />
      <Shortened className="project-problem__reason" text={refText(problem)} />
      <span className="project-problem__more">
        <MoreButton row={row} />
      </span>
      {canRestore(problem) && (
        <Button
          small
          icon="restore"
          label={projectListTexts.restore}
          disabled={project.backups.length === 0}
          onClick={() => {
            projects.show({ kind: 'restore', project, isOpen: false });
          }}
        />
      )}
    </div>
  );
}

function MoreButton({ row }: { readonly row: Row }) {
  const app = useApp();
  return (
    <Menu align="end" items={menuOf(app, row)}>
      <IconButton small icon="more" label={projectListTexts.more} />
    </Menu>
  );
}

function menuOf(app: App, { project, problem }: Row): readonly MenuItem[] {
  const { projects, system } = app;
  return [
    {
      kind: 'action',
      label: revealFileTexts[system],
      run: () => {
        leave(projects.reveal(project.id));
      },
    },
    {
      kind: 'action',
      label: projectListTexts.restore,
      disabled: project.backups.length === 0 || (problem !== undefined && !canRestore(problem)),
      run: () => {
        projects.show({ kind: 'restore', project, isOpen: false });
      },
    },
    { kind: 'separator' },
    {
      kind: 'action',
      label: projectListTexts.remove,
      danger: true,
      run: () => {
        projects.show({ kind: 'remove', project });
      },
    },
  ];
}
