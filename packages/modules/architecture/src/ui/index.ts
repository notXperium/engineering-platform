// What the module "architecture" adds to the window. Every page has a file of its own.

import type { ModuleUi } from '@platform/extension-api/ui';
import { tables } from './architecture-tables.tsx';
import { elementsPage } from './elements-page.ts';
import { functionsLayer } from './functions-layer.ts';
import { functionsPage } from './functions-page.ts';
import { links, states, suggestions } from './inspector-looks.ts';
import { interfacesPage } from './interfaces-page.ts';
import { structurePage } from './structure-page.ts';
import { systemGraphPage } from './system-graph-page.ts';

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
  pages: [systemGraphPage, structurePage, elementsPage, functionsPage, interfacesPage],
  graphLayers: [functionsLayer],
  tables,
  links,
  states,
  suggestions,
};
