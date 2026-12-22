import type { ModuleModel } from '@platform/extension-api/model';
import { moduleTexts } from '@platform/texts';

/** The modules that the user knows by name, in their order (docs/design.md, 7.6). */
export function namedModules(
  modules: readonly ModuleModel[],
): readonly (keyof typeof moduleTexts)[] {
  const there = new Set(modules.map(({ id }) => id));
  return (Object.keys(moduleTexts) as (keyof typeof moduleTexts)[]).filter((id) => there.has(id));
}

/** Those of them that can be hidden. */
export const hideableModules = (modules: readonly ModuleModel[]): readonly string[] =>
  modules.filter(({ hideable }) => hideable).map(({ id }) => id);
