import type { LinkLook, ModuleUi } from '@platform/extension-api/ui';
import { useMemo } from 'react';
import { useApp, useGraph } from '../state/context.ts';
import { sidesOf, type LinkSide } from './link-choices.ts';

const known = new WeakMap<readonly ModuleUi[], readonly LinkLook[]>();

/** What all modules say about how their links look, also those that are hidden. */
export function useLinkLooks(): readonly LinkLook[] {
  const { moduleUis } = useApp();
  const looks = known.get(moduleUis) ?? moduleUis.flatMap(({ links = [] }) => links);
  known.set(moduleUis, looks);
  return looks;
}

/** The ways to link an object of this type, in their order. */
export function useLinkSides(type: string): readonly LinkSide[] {
  const looks = useLinkLooks();
  const { schema } = useGraph();
  return useMemo(() => sidesOf(schema, type, looks), [schema, type, looks]);
}
