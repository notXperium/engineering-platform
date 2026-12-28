import { loadSampleProject } from '@platform/testing';
import { expect, it } from 'vitest';
import { defaultPhaseIds } from './index.ts';

// The tests of "texts" compare the names with the same file, so both fit together.
it('a new project starts with the nine phases of the sample project, in their order', () => {
  const { phases } = JSON.parse(loadSampleProject()['project.json'] ?? '') as {
    readonly phases: readonly { readonly id: string }[];
  };
  expect(defaultPhaseIds).toHaveLength(9);
  expect(defaultPhaseIds).toEqual(phases.map(({ id }) => id));
});
