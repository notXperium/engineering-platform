// What the module "requirements" adds to the window. Every page has a file of its own.

import type { ModuleUi } from '@platform/extension-api/ui';
import { requirementsLayer } from './requirements-layer.ts';
import { tables } from './requirements-table.tsx';
import { requirementsPage } from './requirements-page.ts';
import { links, satisfiedRequirements } from './satisfied-requirements.tsx';

export const requirementsUi: ModuleUi = {
  id: 'requirements',
  navigation: [
    {
      id: 'requirements.nav.table',
      area: 'engineering',
      title: { key: 'page.requirements' },
      page: 'requirements.table',
      order: 1,
    },
  ],
  pages: [requirementsPage],
  graphLayers: [requirementsLayer],
  tables,
  inspector: [satisfiedRequirements],
  links,
};
