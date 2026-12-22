import { schemaIndex, composeSchema } from '@platform/core/model';
import { pageText } from '@platform/texts';
import { isIconName } from '@platform/ui';
import { isAppAction } from '@platform/ui/menu';
import { describe, expect, it } from 'vitest';
import { moduleModels } from './module-models.ts';
import { moduleUis } from './module-uis.ts';

const pages = moduleUis.flatMap(({ pages: own = [] }) => own);
const navigation = moduleUis.flatMap(({ navigation: own = [] }) => own);

describe('what the modules add to the window', () => {
  // docs/design.md, sections 7.2 and 17.2
  it('gives the navigation exactly the views of this stage, in their order', () => {
    const views = (area: string) =>
      navigation
        .filter((entry) => entry.area === area)
        .toSorted((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map(({ title }) => pageText(title));
    expect(views('system')).toEqual([
      'System graph',
      'Structure',
      'Elements',
      'Functions',
      'Interfaces',
    ]);
    expect(views('engineering')).toEqual(['Requirements']);
    expect(views('history')).toEqual(['Notes']);
    expect(navigation).toHaveLength(7);
  });

  it('has a page behind every entry, and an entry for every page', () => {
    expect(navigation.map(({ page }) => page).toSorted()).toEqual(
      pages.map(({ id }) => id).toSorted(),
    );
  });

  it('uses only icons and texts that exist, and every name once', () => {
    for (const { icon, title } of pages) {
      expect(isIconName(icon)).toBe(true);
      expect(pageText(title)).not.toBe(title.key);
    }
    const ids = [...pages, ...navigation].map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('names a table for every type that "Open" can lead to', () => {
    const composed = composeSchema(moduleModels);
    if (!composed.ok) throw new Error('The modules do not fit together');
    const { types } = schemaIndex(composed.schema);
    const tables = pages.flatMap(({ tableOf }) => tableOf ?? []);
    expect(tables.toSorted()).toEqual(['element', 'function', 'interface', 'note', 'requirement']);
    for (const type of tables) expect(types.has(type)).toBe(true);
  });

  // docs/design.md, 8.18: "Create". An interface is made by connecting two elements.
  it('says what can be made, in the order of the navigation, with actions that exist', () => {
    const areas = ['system', 'engineering', 'history'];
    const made = areas
      .flatMap((area) =>
        navigation
          .filter((entry) => entry.area === area)
          .toSorted((a, b) => (a.order ?? 0) - (b.order ?? 0)),
      )
      .map((entry) => pages.find(({ id }) => id === entry.page))
      .filter((page) => page?.creates !== undefined);
    expect(made.map((page) => page?.tableOf)).toEqual([
      'element',
      'function',
      'requirement',
      'note',
    ]);
    const actions = made.flatMap((page) => page?.creates?.action ?? []);
    expect(actions).toHaveLength(3);
    expect(actions.every(isAppAction)).toBe(true);
  });

  it('comes from the same modules as the models', () => {
    expect(moduleUis.map(({ id }) => id).toSorted()).toEqual(
      moduleModels.map(({ id }) => id).toSorted(),
    );
  });
});
