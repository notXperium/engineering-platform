import type { PageDef } from '@platform/extension-api/ui';
import { StructureView } from './structure-view.tsx';

export const structurePage: PageDef = {
  id: 'architecture.structure',
  title: { key: 'page.structure' },
  icon: 'view-tree',
  shows: ['element'],
  content: StructureView,
};
