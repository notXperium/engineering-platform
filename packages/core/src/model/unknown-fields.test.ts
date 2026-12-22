import { arbitraryJson, loadEdgeCases, referenceSchema } from '@platform/testing';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  readProject,
  writeProject,
  type Graph,
  type JsonValue,
  type ProjectFiles,
} from './index.ts';

function open(files: ProjectFiles): Graph {
  const result = readProject(files, referenceSchema);
  if (!result.ok) throw new Error(result.problem.code);
  return result.graph;
}

/** The edge cases with one more field in the last line of every data file and in both others. */
function withField(files: ProjectFiles, field: string): ProjectFiles {
  return Object.fromEntries(
    Object.entries(files).map(([name, text]) => {
      if (text === '{}\n') return [name, `{${field}}`];
      const end = text.lastIndexOf('}');
      return [name, `${text.slice(0, end)},${field}}\n`];
    }),
  );
}

describe('unknown fields', () => {
  const files = loadEdgeCases();

  it('stay in every kind of file, at the top level and among the properties', () => {
    const extended = withField(files, '"legacyNote":{"a":[1,"zwei",true]}');
    const written = writeProject(open(extended));
    const field = '"legacyNote":{"a":[1,"zwei",true]}';
    for (const [name, text] of Object.entries(written)) {
      expect(text.replace(/\s/g, ''), name).toContain(field);
    }
    // And they are still there after the second time.
    expect(writeProject(open(written))).toEqual(written);
  });

  it('are written with the value they had, whatever it is', { timeout: 120_000 }, async () => {
    /** What may be left out or written differently: empty values, NFC, LF, the sign of zero. */
    const strict = (value: JsonValue | undefined): JsonValue | undefined => {
      if (value === null || value === '') return undefined;
      if (typeof value === 'string') return value.replace(/\r\n|\r/g, '\n').normalize('NFC');
      if (Object.is(value, -0)) return 0;
      if (typeof value !== 'object') return value;
      const entries = Object.entries(value)
        .map(([key, item]) => [key, strict(item)] as const)
        .filter((entry): entry is [string, JsonValue] => entry[1] !== undefined);
      if (entries.length === 0) return undefined;
      return Array.isArray(value) ? entries.map(([, item]) => item) : Object.fromEntries(entries);
    };
    await fc.assert(
      fc.property(arbitraryJson, (value) => {
        const extended = withField(files, `"zz":${JSON.stringify(value)}`);
        const written = writeProject(open(extended));
        const line = written['data/variants.jsonl']?.trimEnd().split('\n').at(-1) ?? '';
        const field = Object.entries(JSON.parse(line) as object).find(([key]) => key === 'zz');
        expect(field?.[1]).toEqual(strict(value));
      }),
      { numRuns: 300 },
    );
  });

  it('are changed with the object and survive a change of another field', () => {
    const graph = open(files);
    const object = graph.objects('element').at(-1);
    if (!object) throw new Error('missing');
    const changed = graph.with({ putObjects: [{ ...object, title: 'Neu' }] });
    expect(changed.object(object.id)).toEqual({ ...object, title: 'Neu' });
    expect(writeProject(changed)['data/elements.jsonl']).toBe(
      files['data/elements.jsonl']?.replace('Element mit vierstelliger Nummer', 'Neu'),
    );
  });

  it('keep the line whole if a number would change by reading it', () => {
    const text = `${files['data/functions.jsonl']?.trimEnd().slice(0, -1)},"serial":12345678901234567890}`;
    const graph = open({ ...files, 'data/functions.jsonl': `${text}\n` });
    expect(graph.objects('function')).toEqual([]);
    expect(graph.notes.setAside[0]).toMatchObject({ text, reason: 'unsupported-value' });
    expect(writeProject(graph)['data/functions.jsonl']).toBe(`${text}\n`);
  });
});
