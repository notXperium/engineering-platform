import type { TableDef } from '@platform/extension-api/ui';
import { ObjectTable } from '@platform/ui';

const createElement = (title: string) => ({ name: 'element.create', input: { title } });

/** A new element is not placed yet; the tree and the graph give it a parent. */
export function ElementsTable() {
  return <ObjectTable type="element" create={createElement} newAction="object.new-element" />;
}

export function FunctionsTable() {
  return <ObjectTable type="function" />;
}

export function InterfacesTable() {
  return <ObjectTable type="interface" />;
}

/** The columns that each table starts with (docs/design.md, 10.1). */
export const tables: readonly TableDef[] = [
  {
    id: 'architecture.table.elements',
    title: { key: 'page.elements' },
    type: 'element',
    columns: [
      'key',
      'title',
      'props.label',
      'props.disciplines',
      'props.quantity',
      'props.metrics.mass',
      'props.manufacturer',
    ],
  },
  {
    id: 'architecture.table.functions',
    title: { key: 'page.functions' },
    type: 'function',
    columns: ['key', 'title', 'description'],
  },
  {
    id: 'architecture.table.interfaces',
    title: { key: 'page.interfaces' },
    type: 'interface',
    columns: ['key', 'title', 'props.kind', 'props.spec'],
  },
];
