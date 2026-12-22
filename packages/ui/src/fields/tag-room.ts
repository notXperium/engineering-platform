// How many tags fit into a cell. A cell is far too often drawn to be measured
// each time; the few texts there are, are measured once.

import { tableTexts } from '@platform/texts';
import { tokens } from '../tokens/values.ts';

const gap = tokens['space.3'];
const known = new Map<string, number>();

/** Width of a text in one of the small forms, with everything around it. */
function widthOf(text: string, className: string): number {
  const name = `${className} ${text}`;
  const before = known.get(name);
  if (before !== undefined) return before;
  const probe = document.createElement('span');
  probe.className = `${className} field-probe`;
  probe.textContent = text;
  document.body.append(probe);
  const width = probe.getBoundingClientRect().width;
  probe.remove();
  // Before the font is there, the width belongs to another one.
  const { fonts } = document as { readonly fonts?: FontFaceSet };
  if (fonts?.status !== 'loading') known.set(name, width);
  return width;
}

/** Of all tags in one line. */
export function tagsWidth(texts: readonly string[]): number {
  return texts.reduce((sum, text) => sum + widthOf(text, 'tag') + gap, 0) - gap;
}

/** The largest number of tags, from the first one on, that leaves room for "+2" behind them. */
export function fittingTags(texts: readonly string[], width: number): number {
  if (tagsWidth(texts) <= width) return texts.length;
  for (let count = texts.length - 1; count > 0; count--) {
    const more = widthOf(tableTexts.moreValues(texts.length - count), 'field-more');
    if (tagsWidth(texts.slice(0, count)) + gap + more <= width) return count;
  }
  return 0;
}
