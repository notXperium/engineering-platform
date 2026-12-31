// @vitest-environment jsdom
// Where the focus goes is tested at the real window (apps/desktop/e2e,
// graph-focus.test.ts); here only what makes the graph look after it.

import { act, cleanup, render } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, expect, it } from 'vitest';
import { createStore } from 'zustand/vanilla';
import { DeskProvider, type Desk } from './editor-context.ts';
import { useKeptFocus } from './use-kept-focus.ts';

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
});

/** Boxes without a graph behind them: each one stands for itself. */
const desk = {
  editor: {
    store: createStore(() => ({ structure: { parents: new Map(), standIn: (id: string) => id } })),
  },
} as unknown as Desk;

function Graph() {
  const canvas = useRef<HTMLDivElement>(null);
  useKeptFocus(canvas);
  return (
    <div ref={canvas} tabIndex={-1} data-testid="canvas">
      <div className="react-flow__node" data-id="a" tabIndex={0}>
        <span data-testid="title">A</span>
      </div>
    </div>
  );
}

it('takes a lost focus back after a change in the graph or above the window, and after no other', async () => {
  const view = render(
    <DeskProvider value={desk}>
      <Graph />
      <div data-zone="inspector">
        <ul data-testid="list" />
      </div>
    </DeskProvider>,
  );
  const box = document.querySelector<HTMLElement>('.react-flow__node');
  const loses = async (change: () => void) => {
    act(() => {
      box?.focus();
      box?.blur();
    });
    expect(document.activeElement).toBe(document.body);
    change();
    // The browser tells of a change once the script has ended.
    await Promise.resolve();
    await Promise.resolve();
    return document.activeElement;
  };
  const add = (place: Element) => () => {
    place.append(document.createElement('i'));
  };
  expect(await loses(add(view.getByTestId('list')))).toBe(document.body);
  expect(await loses(add(view.getByTestId('title')))).toBe(box);
  const menu = document.body.appendChild(document.createElement('div'));
  await Promise.resolve();
  expect(
    await loses(() => {
      menu.remove();
    }),
  ).toBe(box);
});
