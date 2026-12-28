import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { Icon, isIconName } from './icon.tsx';
import { iconTable, type IconName } from './icon-table.ts';

// That the table is what docs/design/muster/symbole.json says, and nothing
// else, is checked in apps/desktop/design.config.test.ts.
const names = Object.keys(iconTable).filter(isIconName);

it.each(names)('draws "%s" in both sizes', (name) => {
  for (const size of [16, 32] as const) {
    const html = renderToStaticMarkup(<Icon name={name} size={size} />);
    expect(html).toMatch(/^<svg class="icon[^"]*" viewBox="0 0 (16|32) \1"/);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toMatch(/<(path|circle) /);
    // As React writes them, without a complaint.
    expect(html).not.toMatch(/strokeWidth|<style|url\(/);
  }
});

it('uses the own drawing for 16 where there is one (docs/design.md, 6.1, rule 2)', () => {
  expect(iconTable.search[16].attrs.viewBox).toBe('0 0 16 16');
  expect(iconTable.undo[16].attrs.viewBox).toBe('0 0 32 32');
});

it('knows its names', () => {
  expect(isIconName('view-graph')).toBe(true);
  expect(isIconName('constructor')).toBe(false);
  const name: IconName = 'view-graph';
  expect(names).toContain(name);
});
