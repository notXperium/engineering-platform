// What the user sees when modules are hidden (03-module.md, section 5). Every
// list, the graph and the search read the model through this one place.
// Hiding deletes nothing: the objects stay in the project.

import {
  otherEnd,
  type Graph,
  type GraphReader,
  type Id,
  type LinkFilter,
} from '@platform/core/model';
import type { ModuleModel } from '@platform/extension-api/model';
import type { Contribution, ModuleUi } from '@platform/extension-api/ui';

export interface VisibleModel {
  /** The model without the objects of hidden modules and without links to them. */
  readonly graph: GraphReader;
  readonly isModuleVisible: (module: string) => boolean;
  readonly isObjectVisible: (id: Id) => boolean;
  /** The same for an object or a link. A link is there while both of its ends are. */
  readonly isVisible: (id: Id) => boolean;
  /** Links of this object that lead to objects of hidden modules: "2 hidden". */
  readonly hiddenLinks: (id: Id, filter?: LinkFilter) => number;
}

export function visibleModel(all: Graph, modules: readonly ModuleModel[]): VisibleModel {
  const hidden = hiddenModules(all.project.modules, modules);
  const types = new Set(
    all.schema.types.filter(({ module }) => hidden.has(module)).map(({ id }) => id),
  );
  const objects = [...types].flatMap((type) => all.objects(type).map(({ id }) => id));
  const gone = new Set(objects);
  const links = objects.flatMap((id) => all.linksOf(id).map((link) => link.id));
  const isObjectVisible = (id: Id) => all.object(id) !== undefined && !gone.has(id);
  return {
    graph: objects.length > 0 ? all.with({ deleteObjects: objects, deleteLinks: links }) : all,
    isModuleVisible: (module) => !hidden.has(module),
    isObjectVisible,
    isVisible: (id) => {
      const link = all.link(id);
      return link ? [link.source, link.target].every(isObjectVisible) : isObjectVisible(id);
    },
    hiddenLinks: (id, filter) =>
      gone.size === 0
        ? 0
        : all.linksOf(id, filter).filter((link) => gone.has(otherEnd(link, id))).length,
  };
}

/** Only what may be hidden, whatever stands in the file of the project. */
function hiddenModules(setting: unknown, modules: readonly ModuleModel[]): ReadonlySet<string> {
  const list = (setting as { readonly hidden?: unknown } | null | undefined)?.hidden;
  const named = Array.isArray(list) ? (list as readonly unknown[]) : [];
  return new Set(
    modules.filter(({ id, hideable }) => hideable && named.includes(id)).map(({ id }) => id),
  );
}

/**
 * The contributions of one kind from all visible modules, in their order.
 * `kind` picks them: `(ui) => ui.pages`.
 */
export function visibleContributions<Kind extends Contribution>(
  moduleUis: readonly ModuleUi[],
  isModuleVisible: (module: string) => boolean,
  kind: (ui: ModuleUi) => readonly Kind[] | undefined,
): readonly Kind[] {
  return moduleUis
    .filter(({ id }) => isModuleVisible(id))
    .flatMap((ui) => kind(ui) ?? [])
    .filter(({ when }) => (when?.modules ?? []).every(isModuleVisible))
    .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || 0);
}
