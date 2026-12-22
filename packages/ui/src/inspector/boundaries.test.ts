// What no import rule can say about the inspector (AP8, review of round 0).

import { referenceContributions, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';

declare global {
  interface ImportMeta {
    glob: (
      patterns: readonly string[],
      options: { readonly query: '?raw'; readonly import: 'default'; readonly eager: true },
    ) => Readonly<Record<string, string>>;
  }
}

/** All code of the window, by its path from here. */
const everything = Object.entries(
  import.meta.glob(
    [
      '../**/*.{ts,tsx}',
      '../../../modules/*/src/ui/**/*.{ts,tsx}',
      '../../../../apps/desktop/src/renderer/**/*.{ts,tsx}',
    ],
    { query: '?raw', import: 'default', eager: true },
  ),
).filter(([name]) => !/\.test\.tsx?$/.test(name));

describe('the editor for Markdown', () => {
  // The first editor on a page decides whether the library writes a style block,
  // which the policy for content forbids. "markdown-editor.tsx" takes care of
  // that, so nobody else may make one.
  it('is made in one place only, and only there CodeMirror is used', () => {
    expect(everything.length).toBeGreaterThan(100);
    const users = everything.filter(([, text]) => /['"]@codemirror\//.test(text));
    expect(users.map(([name]) => name)).toEqual(['../fields/markdown-editor.tsx']);
    const makers = everything.filter(([, text]) => /new EditorView\b/.test(text));
    expect(makers.map(([name]) => name)).toEqual(['../fields/markdown-editor.tsx']);
  });
});

describe('the inspector', () => {
  // docs/architecture/04-code-aufbau.md, section 3: "ui" knows no single module.
  it('names no module, none of its relations, rules, types and fields', () => {
    const names = new Set([
      ...referenceContributions.map(({ id }) => id),
      ...referenceSchema.relations.map(({ id }) => id),
      ...referenceSchema.types.map(({ id }) => id),
      ...[...referenceSchema.types, ...referenceSchema.relations].flatMap(({ props }) =>
        Object.keys(props).map((name) => `props.${name}`),
      ),
    ]);
    const found = everything
      .filter(([name]) => name.startsWith('./'))
      .flatMap(([name, text]) =>
        [...text.replaceAll(/\/\*[^]*?\*\/|\/\/.*/g, '').matchAll(/'([^'\n]*)'/g)]
          .map(([, word = '']) => word)
          .filter((word) => names.has(word) || names.has(word.split('.')[0] ?? ''))
          .map((word) => `${name}: ${word}`),
      );
    expect(found).toEqual([]);
  });

  it('reads no field of a module by its name', () => {
    const fields = new Set(
      [...referenceSchema.types, ...referenceSchema.relations].flatMap(({ props }) =>
        Object.keys(props),
      ),
    );
    const readsOf = (text: string) =>
      [...text.matchAll(/propsOf\([^)]*\)(?:\.(\w+)|\['(\w+)'\])/g)].map(
        ([, name, quoted]) => name ?? quoted ?? '',
      );
    // As it stood here once.
    expect(readsOf("date: propsOf(other)['date']").filter((name) => fields.has(name))).toEqual([
      'date',
    ]);
    const found = everything
      .filter(([name]) => name.startsWith('./') || name.startsWith('../palette/'))
      .flatMap(([name, text]) =>
        readsOf(text)
          .filter((field) => fields.has(field))
          .map((field) => `${name}: ${field}`),
      );
    expect(found).toEqual([]);
  });
});
