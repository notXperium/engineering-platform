import { describe, expect, it, vi } from 'vitest';
import { createActionRegistry } from './registry.ts';

const undo = {
  metaKey: true,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  key: 'z',
  code: 'KeyZ',
};

describe('the list of actions', () => {
  it('has every action of the menu, switched off until somebody registers it', () => {
    const actions = createActionRegistry('mac');
    expect(actions.state('project.new')).toEqual({
      id: 'project.new',
      label: 'New project',
      shortcuts: [],
      enabled: false,
    });
    expect(actions.run('project.new')).toBe(false);
  });

  it('carries out what was registered, until it is taken back', () => {
    const actions = createActionRegistry('mac');
    const run = vi.fn();
    const stop = actions.register('project.new', { run });
    expect(actions.state('project.new').enabled).toBe(true);
    expect(actions.run('project.new')).toBe(true);
    stop();
    expect(actions.run('project.new')).toBe(false);
    expect(run).toHaveBeenCalledOnce();
  });

  it('needs an open project for whatever works on one', () => {
    const actions = createActionRegistry('mac');
    const run = vi.fn();
    actions.register('edit.undo', { run, detail: 'Rename element' });
    expect(actions.run('edit.undo')).toBe(false);
    actions.setProjectOpen(true);
    expect(actions.run('edit.undo')).toBe(true);
    expect(actions.state('edit.undo').label).toBe('Undo: Rename element');
  });

  it('means only what the view shows, except for the panels beside it', () => {
    const actions = createActionRegistry('mac');
    actions.setProjectOpen(true);
    const [all, shown] = [vi.fn(), vi.fn()];
    actions.register('object.delete', { run: all });
    const stop = actions.register('object.delete', { run: shown, enabled: false, isPartial: true });
    expect(actions.state('object.delete').enabled).toBe(false);
    expect(actions.run('object.delete')).toBe(false);
    expect(actions.beside.state('object.delete').enabled).toBe(true);
    expect(actions.beside.run('object.delete')).toBe(true);
    stop();
    expect(actions.run('object.delete')).toBe(true);
    expect([all.mock.calls.length, shown.mock.calls.length]).toEqual([2, 0]);
    // What takes over all of it counts beside the view as well.
    actions.register('object.delete', { run: shown });
    actions.beside.run('object.delete');
    expect(shown).toHaveBeenCalledOnce();
  });

  it('lets a view take an action over while it is on the screen', () => {
    const actions = createActionRegistry('mac');
    actions.setProjectOpen(true);
    const [first, second] = [vi.fn(), vi.fn()];
    actions.register('edit.find', { run: first });
    const stop = actions.register('edit.find', { run: second, enabled: false });
    expect(actions.run('edit.find')).toBe(false);
    stop();
    expect(actions.run('edit.find')).toBe(true);
    expect(first).toHaveBeenCalledOnce();
    expect(second).not.toHaveBeenCalled();
  });

  it('takes actions of others with a name and shortcuts of their own', () => {
    const actions = createActionRegistry('windows');
    const run = vi.fn();
    actions.registerOwn('graph.zoom-to-selection', {
      title: 'Zoom to selection',
      shortcuts: { windows: ['Shift+2'] },
      run,
    });
    expect(actions.all().at(-1)).toMatchObject({ label: 'Zoom to selection', enabled: true });
    const press = { ...undo, metaKey: false, shiftKey: true, key: '@', code: 'Digit2' };
    expect(actions.find(press)?.id).toBe('graph.zoom-to-selection');
    // The menu has only the entries of the design.
    expect(actions.menuState()).not.toHaveProperty('graph.zoom-to-selection');
  });

  it('finds the action behind a key, also a switched off one', () => {
    expect(createActionRegistry('mac').find(undo)).toEqual({ id: 'edit.undo', shortcut: 'Mod+Z' });
    expect(createActionRegistry('windows').find(undo)).toBeUndefined();
  });

  it('reports the menu with check marks and what Undo would take back', () => {
    const actions = createActionRegistry('mac');
    actions.setProjectOpen(true);
    actions.register('view.review', { run: vi.fn(), checked: false });
    actions.register('edit.undo', { run: vi.fn(), detail: 'Move element' });
    expect(actions.menuState()).toMatchObject({
      'view.review': { enabled: true, checked: false },
      'edit.undo': { enabled: true, detail: 'Move element' },
      'edit.redo': { enabled: false },
    });
  });
});
