import type { InspectorSection, LinkLook } from '@platform/extension-api/ui';
import type { ModelObject } from '@platform/core/model';
import { LinkedObjectsSection } from '@platform/ui';

/** Where they stand among the links, after those of the structure (docs/design.md, 11.5). */
export const links: readonly LinkLook[] = [
  { relation: 'satisfies', direction: 'out', order: 100 },
  { relation: 'satisfies', direction: 'in', order: 110, wantedBy: ['requirement'] },
  { relation: 'derives-from', direction: 'out', order: 120, wantedBy: ['requirement'] },
  { relation: 'derives-from', direction: 'in', order: 130 },
];

function SatisfiedRequirements({ object }: { readonly object: ModelObject }) {
  return (
    <LinkedObjectsSection object={object} relation="satisfies" direction="out" detail="status" />
  );
}

/** What an element or a function satisfies, with the status of each (docs/design.md, 11.2). */
export const satisfiedRequirements: InspectorSection = {
  id: 'requirements.satisfied',
  title: { key: 'page.requirements' },
  order: 1,
  types: ['element', 'function'],
  content: SatisfiedRequirements,
};
