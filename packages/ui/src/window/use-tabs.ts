import type { PageDef } from '@platform/extension-api/ui';
import { useApp, useFrame, useVisibleModel } from '../state/context.ts';

export interface Tabs {
  /** From left to right. Pages of hidden modules are left out, but not forgotten. */
  readonly tabs: readonly PageDef[];
  readonly active: PageDef | undefined;
}

export function useTabs(): Tabs {
  const app = useApp();
  // Hiding a module takes its pages away.
  useVisibleModel();
  const ids = useFrame((frame) => frame.tabs);
  const activeId = useFrame((frame) => frame.activeTab);
  const tabs = ids.map((id) => app.page(id)).filter((page) => page !== undefined);
  return { tabs, active: tabs.find(({ id }) => id === activeId) ?? tabs[0] };
}
