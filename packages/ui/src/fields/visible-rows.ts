import {
  elementScroll,
  observeElementOffset,
  observeElementRect,
  Virtualizer,
} from '@tanstack/react-virtual';
import {
  useCallback,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';

interface Shown {
  readonly rows: readonly { readonly index: number; readonly start: number }[];
}

export interface VisibleRows extends Shown {
  /** Of all rows together, in pixels. */
  readonly height: number;
  /** Moves the content just as far as needed. */
  readonly scrollTo: (index: number) => void;
}

export interface VisibleRowsOptions {
  readonly count: number;
  /** The element that scrolls. */
  readonly viewport: RefObject<HTMLElement | null>;
  readonly rowHeight: number;
  /** What lies over the rows at the top and stays there, such as the head of a table. */
  readonly head?: number;
}

/** Rows beyond the edge, so that nothing is missing while the content moves. */
const SPARE = 8;

/**
 * Of a long list only the rows that can be seen (docs/design.md, 10.1). All
 * rows have the same height, so where they are is known without measuring.
 */
export function useVisibleRows(options: VisibleRowsOptions): VisibleRows {
  const { count, viewport, rowHeight, head = 0 } = options;
  const [rowWindow] = useState(createRowWindow);
  const { rows } = useSyncExternalStore(rowWindow.subscribe, rowWindow.current);
  useLayoutEffect(() => {
    rowWindow.update({ count, viewport, rowHeight });
  }, [rowWindow, count, viewport, rowHeight]);
  useLayoutEffect(() => rowWindow.start(), [rowWindow]);

  const scrollTo = useCallback(
    (index: number) => {
      const element = viewport.current;
      if (!element) return;
      const top = index * rowHeight;
      const room = element.clientHeight - head;
      if (top < element.scrollTop) element.scrollTo({ top });
      else if (top + rowHeight > element.scrollTop + room) {
        element.scrollTo({ top: top + rowHeight - room });
      }
    },
    [viewport, rowHeight, head],
  );
  return {
    // Until the next look at the list, it may still name rows that are gone.
    rows: rows.filter(({ index }) => index < count),
    height: count * rowHeight,
    scrollTo,
  };
}

/** Holds the calculation of the library outside of React, which only gets its result. */
function createRowWindow() {
  let virtualizer: Virtualizer<HTMLElement, Element> | undefined;
  let shown: Shown = { rows: [] };
  const listeners = new Set<() => void>();
  const look = () => {
    const rows = virtualizer?.getVirtualItems().map(({ index, start }) => ({ index, start })) ?? [];
    const isSame =
      rows.length === shown.rows.length &&
      rows[0]?.index === shown.rows[0]?.index &&
      rows[0]?.start === shown.rows[0]?.start;
    if (isSame) return;
    shown = { rows };
    for (const listener of listeners) listener();
  };
  return {
    current: () => shown,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update: ({ count, viewport, rowHeight }: Required<Omit<VisibleRowsOptions, 'head'>>) => {
      const options = {
        count,
        getScrollElement: () => viewport.current,
        estimateSize: () => rowHeight,
        overscan: SPARE,
        observeElementRect,
        observeElementOffset,
        scrollToFn: elementScroll,
        onChange: look,
      };
      if (virtualizer) virtualizer.setOptions(options);
      else virtualizer = new Virtualizer<HTMLElement, Element>(options);
      virtualizer._willUpdate();
      look();
    },
    start: () => virtualizer?._didMount(),
  };
}
