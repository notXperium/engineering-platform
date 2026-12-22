import type { InspectorSection } from '@platform/extension-api/ui';
import type { ModelObject } from '@platform/core/model';
import { LinkedObjectsSection } from '@platform/ui';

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
