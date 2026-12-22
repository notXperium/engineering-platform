// What the module "architecture" adds to the window. AP9 and AP10 give the
// pages their content.

import type { ModuleUi } from '@platform/extension-api/ui';

export const architectureUi: ModuleUi = {
  id: 'architecture',
  navigation: [
    {
      id: 'architecture.nav.graph',
      area: 'system',
      title: { key: 'page.system-graph' },
      page: 'architecture.graph',
      order: 1,
    },
    {
      id: 'architecture.nav.structure',
      area: 'system',
      title: { key: 'page.structure' },
      page: 'architecture.structure',
      order: 2,
    },
    {
      id: 'architecture.nav.elements',
      area: 'system',
      title: { key: 'page.elements' },
      page: 'architecture.elements',
      order: 3,
    },
    {
      id: 'architecture.nav.functions',
      area: 'system',
      title: { key: 'page.functions' },
      page: 'architecture.functions',
      order: 4,
    },
    {
      id: 'architecture.nav.interfaces',
      area: 'system',
      title: { key: 'page.interfaces' },
      page: 'architecture.interfaces',
      order: 5,
    },
  ],
  pages: [
    {
      id: 'architecture.graph',
      title: { key: 'page.system-graph' },
      icon: 'view-graph',
      shows: ['element', 'interface'],
    },
    {
      id: 'architecture.structure',
      title: { key: 'page.structure' },
      icon: 'view-tree',
      shows: ['element'],
    },
    {
      id: 'architecture.elements',
      title: { key: 'page.elements' },
      icon: 'view-table',
      shows: ['element'],
      tableOf: 'element',
    },
    {
      id: 'architecture.functions',
      title: { key: 'page.functions' },
      icon: 'view-table',
      shows: ['function'],
      tableOf: 'function',
    },
    {
      id: 'architecture.interfaces',
      title: { key: 'page.interfaces' },
      icon: 'view-table',
      shows: ['interface'],
      tableOf: 'interface',
    },
  ],
};
