import type { PageDef } from '@platform/extension-api/ui';
import type { ComponentType } from 'react';
import type { App } from '../state/app.ts';
import type { StructureCommands } from './steps.ts';
import type { Interfaces } from './structure.ts';

/** What the module that owns the structure says about it. */
export interface StructureOwner {
  readonly commands: StructureCommands;
  readonly interfaces: Interfaces;
}

const owners = new WeakMap<ComponentType, StructureOwner>();

/** Remembers that this is the content of a page with a graph. */
export function markGraphPage(content: ComponentType, owner: StructureOwner): ComponentType {
  owners.set(content, owner);
  return content;
}

/** The page with the graph. The window knows no single module, so it finds it by its content. */
export function findGraphPage({
  moduleUis,
}: App): (StructureOwner & { readonly page: PageDef }) | undefined {
  for (const page of moduleUis.flatMap(({ pages = [] }): readonly PageDef[] => pages)) {
    const owner = page.content && owners.get(page.content);
    if (owner) return { ...owner, page };
  }
  return undefined;
}
