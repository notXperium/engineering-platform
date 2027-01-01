import type { LinkLook, ModuleUi } from '@platform/extension-api/ui';
import { useMemo } from 'react';
import { useApp, useGraph } from '../state/context.ts';
import { knownSidesOf, type LinkSide } from './link-choices.ts';

const known = new WeakMap<readonly ModuleUi[], readonly LinkLook[]>();

/** What all modules say about how their links look, also those that are hidden. */
export function useLinkLooks(): readonly LinkLook[] {
  const { moduleUis } = useApp();
  const looks = known.get(moduleUis) ?? moduleUis.flatMap(({ links = [] }) => links);
  known.set(moduleUis, looks);
  return looks;
}

/** The links that an object of this type can have, in their order. */
export function useLinkSides(type: string): readonly LinkSide[] {
  const looks = useLinkLooks();
  const { schema } = useGraph();
  return useMemo(() => knownSidesOf(schema, type, looks), [schema, type, looks]);
}
