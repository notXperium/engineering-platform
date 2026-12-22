// Types and relations of the module "requirements" (01-datenschema.md, sections 7 and 8).
// May run in the user interface: it only reads.

import type { ModuleModel } from '@platform/extension-api/model';

const module = 'requirements';

export const requirementsModel: ModuleModel = {
  id: module,
  kind: 'core',
  hideable: true,
  requires: ['kernel', 'architecture'],
  types: [
    {
      id: 'requirement',
      module,
      file: 'requirements',
      keyPrefix: 'REQ',
      statuses: ['draft', 'approved'],
      linkable: true,
      props: {
        kind: { type: 'enum', values: ['goal', 'functional', 'performance', 'constraint'] },
        priority: { type: 'enum', values: ['must', 'should', 'could'] },
        verification: { type: 'enum', values: ['test', 'analysis', 'inspection', 'demonstration'] },
        rationale: { type: 'text' },
      },
    },
  ],
  relations: [
    { id: 'satisfies', module, from: ['element', 'function'], to: ['requirement'], props: {} },
    {
      id: 'derives-from',
      module,
      from: ['requirement'],
      to: ['requirement'],
      props: {},
      acyclic: true,
    },
  ],
};
