// The five zones of the window and the way between them (docs/design.md, 14.2).

export const zones = ['top-bar', 'navigation', 'workspace', 'inspector', 'review'] as const;
export type Zone = (typeof zones)[number];

/** On the element of a zone. A collapsed zone has `data-collapsed` and is left out. */
export const zone = (name: Zone, collapsed = false) => ({
  'data-zone': name,
  ...(collapsed && { 'data-collapsed': '' }),
});

const focusable =
  'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), a[href], [tabindex]';

export interface Zones {
  /** Goes to the next or the previous zone, where the focus was the last time. */
  readonly step: (by: 1 | -1) => void;
  readonly focus: (name: Zone) => void;
  /** Where the focus is now. */
  readonly current: () => Zone | undefined;
  /** Remembers from now on where the focus is. Gives the way to stop. */
  readonly watch: () => () => void;
}

export function createZones(document: Document): Zones {
  const last = new Map<Zone, WeakRef<HTMLElement>>();

  const elementOf = (name: Zone) =>
    document.querySelector<HTMLElement>(`[data-zone="${name}"]:not([data-collapsed])`);
  const zoneOf = (target: Element | null) =>
    target?.closest<HTMLElement>('[data-zone]')?.dataset['zone'] as Zone | undefined;
  const current = () => zoneOf(document.activeElement);

  const focus = (name: Zone) => {
    const element = elementOf(name);
    if (!element) return;
    const before = last.get(name)?.deref();
    if (before && element.contains(before)) {
      before.focus();
      if (document.activeElement === before) return;
    }
    // Without a control the zone itself takes the focus, so that the keys go there.
    const start = element.querySelector<HTMLElement>('[data-zone-start]') ?? element;
    const inside = [...start.querySelectorAll<HTMLElement>(focusable)].find(
      ({ tabIndex }) => tabIndex >= 0,
    );
    (inside ?? start).focus();
  };

  return {
    focus,
    current,
    step: (by) => {
      const there = zones.filter((name) => elementOf(name) !== null);
      const now = current();
      const place = now === undefined ? -1 : there.indexOf(now);
      const start = place < 0 && by === -1 ? 0 : place;
      const next = there[(start + by + there.length) % there.length];
      if (next !== undefined) focus(next);
    },
    watch: () => {
      const remember = ({ target }: FocusEvent) => {
        if (!(target instanceof HTMLElement)) return;
        const name = zoneOf(target);
        if (name) last.set(name, new WeakRef(target));
      };
      document.addEventListener('focusin', remember);
      return () => {
        document.removeEventListener('focusin', remember);
      };
    },
  };
}
