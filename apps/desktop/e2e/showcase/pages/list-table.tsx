// A list outside of any project, as the projects will be one (docs/design.md, 7.7).

import {
  Button,
  IconButton,
  ListTable,
  Status,
  TooltipProvider,
  type ListColumn,
} from '@platform/ui';
import { createRoot } from 'react-dom/client';

interface Project {
  readonly name: string;
  readonly opened: string;
  readonly objects?: number;
  readonly reason?: string;
}
const projects: readonly Project[] = [
  { name: 'Cyberdeck', opened: '2026-12-12 20:31', objects: 23 },
  {
    name: 'Weather station',
    opened: '2026-11-30 18:02',
    reason: 'The project file is not valid JSON.',
  },
  { name: 'Tangara', opened: '2026-12-21 14:05', objects: 60 },
];
const names = ['Name', 'Last opened', 'Objects', 'Open', 'More actions', 'Restore backup'];
const [name, opened, objects, open = '', more = '', restore = ''] = names;

const columns: readonly ListColumn<Project>[] = [
  {
    id: 'name',
    label: name ?? '',
    width: 'rest',
    content: (one) => <strong>{one.name}</strong>,
    sortBy: (one) => one.name,
  },
  {
    id: 'opened',
    label: opened ?? '',
    content: (one) => one.opened,
    sortBy: (one) => one.opened,
  },
  {
    id: 'objects',
    label: objects ?? '',
    align: 'end',
    width: 90,
    content: (one) => one.objects,
    sortBy: (one) => one.objects,
  },
  {
    id: 'problem',
    width: 460,
    content: (one) =>
      one.reason !== undefined && (
        <>
          <Status tone="negative" icon="problem" word="Can’t open" />
          <span>{one.reason}</span>
          <Button small icon="restore" label={restore} />
        </>
      ),
  },
  {
    id: 'actions',
    onlyActive: true,
    content: () => (
      <>
        <Button small label={open} />
        <IconButton small icon="more" label={more} />
      </>
    ),
  },
];

const root = document.getElementById('root');
if (!root) throw new Error('No element with the id "root"');
createRoot(root).render(
  <TooltipProvider>
    <div className="list-page">
      <ListTable
        label="Projects"
        items={projects}
        idOf={(one) => one.name}
        columns={columns}
        sort={{ column: 'opened', dir: 'desc' }}
      />
    </div>
  </TooltipProvider>,
);
document.documentElement.dataset['ready'] = '';
