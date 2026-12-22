import type { PageDef } from '@platform/extension-api/ui';

/** AP9 gives it its `content`. */
export const structurePage: PageDef = {
  id: 'architecture.structure',
  title: { key: 'page.structure' },
  icon: 'view-tree',
  shows: ['element'],
};
