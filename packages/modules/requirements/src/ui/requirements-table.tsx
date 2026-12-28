import type { Id } from '@platform/core/model';
import type { TableDef } from '@platform/extension-api/ui';
import { objectMenuTexts, tableTexts } from '@platform/texts';
import { ObjectTable, useApp, useObjectMenu, useSession } from '@platform/ui';

export function RequirementsTable() {
  const derive = useDerive();
  useObjectMenu(([from, ...others]) =>
    from === undefined || others.length > 0
      ? []
      : [
          {
            kind: 'action',
            label: objectMenuTexts.deriveRequirement,
            icon: 'requirement',
            run: () => {
              derive(from);
            },
          },
        ],
  );
  return <ObjectTable type="requirement" newAction="object.new-requirement" />;
}

/** Makes a requirement that comes from this one, and opens its title to be overwritten. */
function useDerive(): (from: Id) => void {
  const { actions, messages } = useApp();
  const session = useSession();
  const derive = async (from: Id) => {
    const title = objectMenuTexts.newRequirement;
    const outcome = await session.execute('requirement.derive', { from, title });
    if (!outcome.ok) return;
    const { id } = outcome.result as { readonly id: Id };
    session.select([id]);
    // The table draws the new row first. A filter can hide it; then nothing would show it.
    window.setTimeout(() => {
      if (actions.run('object.rename')) return;
      messages.toast({ kind: 'success', text: tableTexts.created(title) });
    });
  };
  return (from) => {
    derive(from).catch(messages.unexpected);
  };
}

/** The columns that the table starts with (docs/design.md, 10.1). */
export const tables: readonly TableDef[] = [
  {
    id: 'requirements.table.requirements',
    title: { key: 'page.requirements' },
    type: 'requirement',
    columns: ['key', 'title', 'status', 'props.kind', 'props.priority', 'props.verification'],
  },
];
