// For tests only: what jsdom lacks of a browser. There is no layout in it, so
// everything about sizes and places is tested at the showcase (apps/desktop/e2e).

class NoSizes implements ResizeObserver {
  observe(): void {
    // Nothing ever has a size.
  }
  unobserve(): void {
    // See above.
  }
  disconnect(): void {
    // See above.
  }
}

export function completeBrowser(): void {
  globalThis.ResizeObserver = NoSizes;
  const nothing = () => undefined;
  Object.assign(HTMLElement.prototype, {
    scrollIntoView: nothing,
    scrollTo: nothing,
    hasPointerCapture: () => false,
    setPointerCapture: nothing,
    releasePointerCapture: nothing,
  });
}
