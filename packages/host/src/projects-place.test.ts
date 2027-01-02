// The place of all projects through the protocol (06-speicher.md, section 1):
// asking the user, moving, what goes into the trash, and who has to wait. How the
// store copies and checks stands in packages/store/src/move.test.ts.

import type { MoveControl, MoveProblem, MoveResult, ProjectStore } from '@platform/core/ports';
import {
  FilesComputer,
  loadEdgeCases,
  loadSampleProject,
  memoryFolder,
  placeNames,
  ProtocolClient,
} from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { createHost } from './host.ts';

const usual = placeNames.join(memoryFolder, 'projects');
const visible = placeNames.atTop('Ann', 'visible');

async function begin(change: (store: ProjectStore) => Partial<ProjectStore> = () => ({})) {
  const files = new FilesComputer();
  const { computer } = files;
  await computer.addProject({ files: loadSampleProject(), folder: 'tangara' });
  await computer.addProject({ files: loadEdgeCases(), folder: 'edge-cases' });
  const application = files.application();
  const host = createHost({
    ...application,
    openStore: (format) => {
      const store = application.openStore(format);
      const changes = change(store);
      return new Proxy(store, {
        get: (target, name) => {
          const given: unknown = Reflect.get(changes, name) ?? Reflect.get(target, name);
          return typeof given === 'function' ? (given.bind(target) as unknown) : given;
        },
      });
    },
  });
  const client = ProtocolClient.of(host);
  const [first] = await client.get('projects.list', null);
  return { files, computer, client, id: first?.id ?? '' };
}

const move = { ok: true, forTrash: [] } as const;
const nothing = null;

describe('moving all projects', () => {
  it('goes where the user says, tells how far it is, and the old folders go to the trash', async () => {
    const { files, computer, client } = await begin();
    const list = await client.get('projects.list', nothing);
    expect(await client.get('app.projectsFolder', nothing)).toEqual({ folder: usual });
    files.choose([visible]);
    expect(await client.get('app.moveProjects', nothing)).toEqual({ moved: true });
    expect(files.asked).toEqual(['projects-folder']);
    expect(await client.get('app.projectsFolder', nothing)).toEqual({ folder: visible });
    expect(computer.trashed.sort()).toEqual(['edge-cases', 'tangara']);
    expect(await computer.projectFolders()).toEqual([]);
    expect(await client.get('projects.list', nothing)).toEqual(list);
    const [progress] = client.eventsAbout('app.moveProgress');
    expect(progress?.totalFiles).toBeGreaterThan(20);
    // The clock stands still, and it is told ten times a second at most; but always the end.
    const [, last, ...others] = client.eventsAbout('app.moveProgress');
    expect(others).toEqual([]);
    expect(last).toEqual({
      ...last,
      files: progress?.totalFiles,
      bytes: progress?.totalBytes,
    });
    await client.open(list[0]?.id ?? '');
    // Only the answer that is there for it names the folder.
    const withoutIt = client.received.filter(
      (message) => !JSON.stringify(message).includes('"folder"'),
    );
    expect(JSON.stringify([withoutIt, computer.log])).not.toContain('visible');
    expect(computer.log.map((line) => JSON.parse(line) as unknown)).toContainEqual(
      expect.objectContaining({ event: 'move', outcome: 'ok' }),
    );
  });

  it('does nothing if the user chooses no folder', async () => {
    const { client, computer } = await begin();
    expect(await client.get('app.moveProjects', nothing)).toEqual({ moved: false });
    expect(computer.trashed).toEqual([]);
    expect(await client.get('app.projectsFolder', nothing)).toEqual({ folder: usual });
  });

  it('is refused while a project is open, before the user is asked', async () => {
    const { files, client, id } = await begin();
    await client.open(id);
    const error = { code: 'conflict', message: { key: 'error.move-projects.project-open' } };
    files.choose([visible]);
    expect(await client.refusal('app.moveProjects', nothing)).toEqual(error);
    expect(await client.refusal('app.useUsualFolder', nothing)).toEqual(error);
    expect(files.asked).toEqual([]);
  });

  const problems: Record<MoveProblem['code'], 'conflict' | 'constraint' | 'internal'> = {
    'project-open': 'conflict',
    'projects-changed': 'conflict',
    cancelled: 'conflict',
    'projects-folder-missing': 'constraint',
    'folder-not-empty': 'constraint',
    'folder-overlaps': 'constraint',
    'folder-not-usable': 'constraint',
    'copy-incomplete': 'internal',
    'disk-failed': 'internal',
    unexpected: 'internal',
  };
  it.each(Object.entries(problems))(
    'says why it is refused, and tidies up: %s',
    async (code, kind) => {
      const begun = placeNames.join(visible, 'begun');
      const message = { key: 'error.store.unexpected' };
      const problem = { code, message, system: 'EIO', cause: new Error(visible) } as MoveProblem;
      const { files, client, computer } = await begin(() => ({
        moveProjects: () => Promise.resolve({ ok: false, problem, forTrash: [begun] }),
      }));
      await computer.write(placeNames.join(begun, 'x.txt'), 'x');
      files.choose([visible]);
      expect(await client.refusal('app.moveProjects', nothing)).toEqual({
        code: kind,
        message: { key: `error.move-projects.${code}` },
      });
      expect(computer.trashed.map((place) => placeNames.nameOf(place))).toEqual(['begun']);
      expect(computer.log.join()).toContain(`"event":"move","outcome":"${code}"`);
      expect(computer.log.join()).not.toMatch(/visible|Ann/);
      // And afterwards everything goes on.
      expect(await client.get('projects.list', nothing)).toHaveLength(2);
    },
  );

  const moved =
    (forTrash: readonly string[], totalFiles: number) =>
    (_: string, control: MoveControl): Promise<MoveResult> => {
      control.onProgress({ files: 0, bytes: 0, totalFiles, totalBytes: totalFiles });
      return Promise.resolve({ ok: true, forTrash });
    };
  const kept = (code: string) => ({
    moved: true,
    oldFoldersKept: { code, message: { key: `move-projects.old-folders-kept.${code}` } },
  });

  it('says that the old folders are still there, and why', async () => {
    const unsafe = await begin(() => ({ moveProjects: moved([], 7) }));
    unsafe.files.choose([visible]);
    expect(await unsafe.client.get('app.moveProjects', nothing)).toEqual(kept('not-safe-yet'));
    expect(unsafe.computer.trashed).toEqual([]);

    const places = ['tangara', 'edge-cases'].map((name) => placeNames.join(usual, name));
    const refused = await begin(() => ({ moveProjects: moved(places, 7) }));
    refused.files.choose([visible]);
    refused.computer.systemFailure = new Error('/home/Ann');
    expect(await refused.client.get('app.moveProjects', nothing)).toEqual(kept('trash-failed'));
    expect(refused.computer.log.join()).toContain('"outcome":"old-folders-kept"');
    expect(refused.computer.log.join()).not.toContain('Ann');

    // Nobody has to be told of folders that were never there.
    const empty = await begin(() => ({ moveProjects: moved([], 0) }));
    empty.files.choose([visible]);
    expect(await empty.client.get('app.moveProjects', nothing)).toEqual({ moved: true });
  });

  it('meanwhile nobody changes the projects or opens one, until it is done or stopped', async () => {
    let finish: () => void = () => undefined;
    let control: MoveControl | undefined;
    const { files, client, id } = await begin(() => ({
      moveProjects: (_, given) => {
        control = given;
        return new Promise<MoveResult>((resolve) => {
          finish = () => {
            const problem = { code: 'cancelled' } as const;
            resolve(given.isCancelled() ? { ok: false, problem, forTrash: [] } : move);
          };
        });
      },
    }));
    files.choose([visible]);
    const moving = client.ask('app.moveProjects', nothing);
    // The list can be seen, and says when the other call has come so far.
    while (!control) await client.get('projects.list', nothing);
    const error = { code: 'conflict', message: { key: 'error.conflict.projects-moving' } };
    const init = { title: 'New', viewTitle: 'Graph', phases: [{ id: 'a', title: 'A' }] };
    expect(await client.refusal('projects.create', init)).toEqual(error);
    expect(await client.refusal('projects.remove', { projectId: id })).toEqual(error);
    const backup = { projectId: id, backupId: 'x' };
    expect(await client.refusal('projects.restoreBackup', backup)).toEqual(error);
    expect(await client.refusal('projects.open', { projectId: id })).toEqual(error);
    expect(await client.refusal('projects.reveal', { projectId: id })).toEqual(error);
    expect(await client.refusal('app.useUsualFolder', nothing)).toEqual(error);
    expect(await client.refusal('app.moveProjects', nothing)).toEqual(error);
    expect(await client.get('app.cancelMove', nothing)).toBeNull();
    finish();
    expect(await moving).toMatchObject({
      ok: false,
      error: { code: 'conflict', message: { key: 'error.move-projects.cancelled' } },
    });
    await client.open(id);
    await client.close();
    // A new attempt is not stopped by the old word.
    control = undefined;
    files.choose([visible]);
    const again = client.get('app.moveProjects', nothing);
    while (!control) await client.get('projects.list', nothing);
    finish();
    expect((await again).moved).toBe(true);
  });
});

describe('a chosen folder that is not there', () => {
  it('is named as such, and the usual one counts again when the user wants it', async () => {
    const { files, computer, client } = await begin();
    files.choose([visible]);
    await client.get('app.moveProjects', nothing);
    await computer.files.remove(visible);
    const message = { key: 'error.move-projects.projects-folder-missing' };
    expect(await client.get('app.projectsFolder', nothing)).toEqual({
      folder: visible,
      problem: { code: 'projects-folder-missing', message },
    });
    expect(await client.get('projects.list', nothing)).toEqual([]);
    expect(await client.get('app.useUsualFolder', nothing)).toBeNull();
    expect(await client.get('app.projectsFolder', nothing)).toEqual({ folder: usual });
    const init = { title: 'New', viewTitle: 'Graph', phases: [{ id: 'a', title: 'A' }] };
    await client.get('projects.create', init);
    expect(await client.get('projects.list', nothing)).toHaveLength(1);
  });

  it('says so if another running application has a project open', async () => {
    const message = { key: 'error.store.project-in-use' };
    const { client } = await begin(() => ({
      useUsualFolder: () =>
        Promise.resolve({ ok: false, problem: { code: 'project-in-use', message } }),
    }));
    expect(await client.refusal('app.useUsualFolder', nothing)).toEqual({
      code: 'conflict',
      message: { key: 'error.move-projects.project-open' },
    });
  });
});
