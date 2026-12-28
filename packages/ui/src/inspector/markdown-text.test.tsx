// @vitest-environment jsdom
// Markdown as it is read (docs/design.md, 4.3, rule 8).

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MarkdownText } from './markdown-text.tsx';

afterEach(cleanup);
const html = (text: string) => {
  const { container } = render(<MarkdownText text={text} />);
  return container.firstElementChild?.innerHTML;
};

describe('Markdown is read', () => {
  it.each([
    ['One\ntwo\n\nthree', '<p>One two</p><p>three</p>'],
    ['# A\n## B\n### C\n#### D', '<h1>A</h1><h2>B</h2><h3>C</h3><h3>D</h3>'],
    ['Title\n===', '<h1>Title</h1>'],
    ['**1 A** and *no* `PROG1`', '<p><strong>1 A</strong> and <em>no</em> <code>PROG1</code></p>'],
    ['***both***', '<p><em><strong>both</strong></em></p>'],
    ['- a\n- b\n  - c', '<ul><li><p>a</p></li><li><p>b</p><ul><li><p>c</p></li></ul></li></ul>'],
    ['3. a\n4. b', '<ol start="3"><li><p>a</p></li><li><p>b</p></li></ol>'],
    ['> a\n> b', '<blockquote><p>a b</p></blockquote>'],
    ['```\na\n  b\n```', '<pre><code>a\n  b</code></pre>'],
    ['a\n\n---\n\nb', '<p>a</p><hr><p>b</p>'],
    ['one  \ntwo', '<p>one<br>two</p>'],
    ['2 \\* 3 &lt; 7 &amp; more', '<p>2 * 3 &lt; 7 &amp; more</p>'],
    ['BOM_v2_final and 3*4*5', '<p>BOM_v2_final and 3<em>4</em>5</p>'],
  ])('%j', (text, expected) => {
    expect(html(text)).toBe(expected);
  });

  it('with links that open outside, and only those to the network', () => {
    const { container } = render(
      <MarkdownText text={'[the sheet](https://example.com/a?b=1) <https://x.y>'} />,
    );
    const links = [...container.querySelectorAll('a')];
    expect(links.map(({ textContent, href }) => [textContent, href])).toEqual([
      ['the sheet', 'https://example.com/a?b=1'],
      ['https://x.y', 'https://x.y/'],
    ]);
    expect(links.every(({ target }) => target === '_blank')).toBe(true);
    expect(html('[a](javascript:alert(1)) [b](file:///etc/passwd)')).toBe('<p>a b</p>');
  });

  it('never carries out HTML, and shows the text of an image', () => {
    const run = vi.fn();
    Object.assign(globalThis, { run });
    expect(html('<img src=x onerror=run()> ![a plan](https://x.y/z.png)')).toBe(
      '<p>&lt;img src=x onerror=run()&gt; a plan</p>',
    );
    expect(html('<script>run()</script>')).toBe('<p>&lt;script&gt;run()&lt;/script&gt;</p>');
    expect(run).not.toHaveBeenCalled();
  });

  it('is nothing without a text', () => {
    expect(html('')).toBe('');
  });
});
