import type { ComponentType } from 'react';

const pages = new WeakSet<ComponentType>();

/** Remembers that this is the content of a page with a graph. */
export function markGraphPage(content: ComponentType): ComponentType {
  pages.add(content);
  return content;
}

/** "Show in graph" finds its page by this; the window knows no single module. */
export function isGraphPage(content: ComponentType): boolean {
  return pages.has(content);
}
