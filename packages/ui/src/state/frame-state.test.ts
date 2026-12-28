import { describe, expect, it, vi } from 'vitest';
import { createFrameStore, readFrame } from './frame-state.ts';

const first = {
  navigation: true,
  inspector: true,
  review: false,
  inspectorWidth: 332,
  reviewHeight: 156,
  tabs: [],
  activeTab: null,
  lastPages: {},
};

describe('what the computer remembers', () => {
  it.each([null, 7, [], {}, 'x'])('is the default for %j', (saved) => {
    expect(readFrame(saved)).toEqual(first);
  });

  it('comes back as it was', () => {
    const state = { ...first, review: true, tabs: ['a', 'b'], activeTab: 'b', reviewHeight: 200 };
    expect(readFrame(state)).toEqual(state);
  });

  it('loses only the parts that do not fit', () => {
    const saved = { inspectorWidth: 9999, reviewHeight: 3, navigation: 'no', tabs: ['a'], old: 1 };
    expect(readFrame(saved)).toEqual({ ...first, tabs: ['a'] });
  });
});

describe('tabs', () => {
  const create = () => {
    const save = vi.fn();
    const store = createFrameStore(readFrame(null), save);
    for (const page of ['a', 'b', 'c']) store.openPage(page);
    return { store, save };
  };

  it('open once for each page, and become active when opened again', () => {
    const { store } = create();
    store.openPage('a');
    expect(store.getState()).toMatchObject({ tabs: ['a', 'b', 'c'], activeTab: 'a' });
  });

  it('hand the active place to the neighbor when they close', () => {
    const { store } = create();
    store.openPage('b');
    store.closePage('b');
    expect(store.getState()).toMatchObject({ tabs: ['a', 'c'], activeTab: 'c' });
    store.closePage('c');
    store.closePage('a');
    expect(store.getState()).toMatchObject({ tabs: [], activeTab: null });
  });

  it('leave the active one alone when another closes', () => {
    const { store } = create();
    store.closePage('a');
    store.closePage('unknown');
    expect(store.getState()).toMatchObject({ tabs: ['b', 'c'], activeTab: 'c' });
  });

  it('are saved with every change, and only then', () => {
    const { store, save } = create();
    save.mockClear();
    store.openPage('c');
    expect(save).not.toHaveBeenCalled();
    store.toggle('review');
    expect(save.mock.lastCall?.[0]).toMatchObject({ review: true, activeTab: 'c' });
  });
});
