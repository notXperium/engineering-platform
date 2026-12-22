import { arbitraryGraph, arbitraryJson, referenceSchema } from '@platform/testing';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { JsonValue } from './index.ts';
import {
  modelFindings,
  readProject,
  writeProject,
  type Graph,
  type ProjectFiles,
} from './index.ts';

function open(files: ProjectFiles): Graph {
  const result = readProject(files, referenceSchema);
  if (!result.ok) throw new Error(result.problem.code);
  return result.graph;
}

function contentOf(graph: Graph): unknown {
  return {
    project: graph.project,
    objects: graph.objects(),
    links: graph.links(),
    setAside: graph.notes.setAside,
  };
}

/** Gives the next random number; fast-check remembers them all. */
type NextNumber = () => number;

function shuffled<T>(items: readonly T[], next: NextNumber): T[] {
  return items
    .map((item) => ({ item, place: next() }))
    .sort((a, b) => a.place - b.place)
    .map(({ item }) => item);
}

/** The same JSON value with its keys in another order and with spaces between them. */
function scrambledJson(value: JsonValue | undefined, next: NextNumber): string {
  if (typeof value !== 'object' || value === null) return JSON.stringify(value ?? null);
  if (Array.isArray(value)) {
    const items = (value as readonly JsonValue[]).map((item) => scrambledJson(item, next));
    return `[ ${items.join(' ,')}]`;
  }
  const fields = Object.entries(value).map(
    ([key, item]) => `${JSON.stringify(key)}\t: ${scrambledJson(item, next)}`,
  );
  return `{${shuffled([...fields, '"empty": null'], next).join(', ')} }`;
}

function scrambledFiles(files: ProjectFiles, next: NextNumber): ProjectFiles {
  const entries = Object.entries(files).map(([name, text]) => {
    const values = name.endsWith('.jsonl') ? text.trimEnd().split('\n') : [text];
    const lines = values.map((line) => scrambledJson(JSON.parse(line) as JsonValue, next));
    return [name, `\uFEFF${shuffled([...lines, ''], next).join('\r\n')}`] as const;
  });
  return Object.fromEntries(shuffled(entries, next));
}

/** They take seconds, and longer on a busy machine. */
const patience = { timeout: 120_000 };

describe('for any model', patience, () => {
  it('writing and reading gives the same model', async () => {
    await fc.assert(
      fc.property(arbitraryGraph(), (graph) => {
        const read = open(writeProject(graph));
        expect(contentOf(read)).toEqual(contentOf(graph));
      }),
      { numRuns: 300 },
    );
  });

  it('reading and writing gives the same bytes', async () => {
    await fc.assert(
      fc.property(arbitraryGraph(), (graph) => {
        const files = writeProject(graph);
        expect(writeProject(open(files))).toEqual(files);
      }),
      { numRuns: 300 },
    );
  });

  it('the order of lines and fields that were read does not change the bytes', async () => {
    await fc.assert(
      fc.property(arbitraryGraph(), fc.gen(), (graph, generate) => {
        const files = writeProject(graph);
        const scrambled = scrambledFiles(files, () => generate(fc.nat));
        expect(writeProject(open(scrambled))).toEqual(files);
      }),
      { numRuns: 300 },
    );
  });

  it('the only findings are unknown fields: the random models are valid', async () => {
    await fc.assert(
      fc.property(arbitraryGraph(), (graph) => {
        const others = modelFindings(graph).filter(({ rule }) => rule !== 'kernel.unknown-field');
        expect(others).toEqual([]);
      }),
    );
  });
});

describe('for any damage', patience, () => {
  /** Replaces, cuts, repeats and moves pieces of the data files. */
  const damage = fc.record({
    file: fc.nat(),
    at: fc.nat(),
    length: fc.nat({ max: 40 }),
    insert: fc.oneof(
      fc.constantFrom('\n', '{}', '\r', '\r\r\n', '\uFEFF', '"', ',', '1e999', 'null\n', '\n\n'),
      fc.string({ maxLength: 5 }),
      arbitraryJson.map((value) => `\n${JSON.stringify(value)}\n`),
    ),
  });
  const swap = fc.record({ from: fc.nat(), to: fc.nat() });

  function damagedFiles(
    files: ProjectFiles,
    damages: readonly { file: number; at: number; length: number; insert: string }[],
    swaps: readonly { from: number; to: number }[],
  ): ProjectFiles {
    const damaged: Record<string, string> = { ...files };
    const names = Object.keys(files).filter((name) => name.endsWith('.jsonl'));
    const nameAt = (index: number): string => names[index % names.length] ?? '';
    for (const { from, to } of swaps) {
      // Copies a line into another file or into the same one: repeated ids, foreign types.
      const lines = (damaged[nameAt(from)] ?? '').split('\n');
      damaged[nameAt(to)] = `${lines[from % lines.length] ?? ''}\n${damaged[nameAt(to)] ?? ''}`;
    }
    for (const { file, at, length, insert } of damages) {
      const text = damaged[nameAt(file)] ?? '';
      const start = at % (text.length + 1);
      damaged[nameAt(file)] = text.slice(0, start) + insert + text.slice(start + length);
    }
    return damaged;
  }

  it('the project opens, and nothing gets lost', async () => {
    await fc.assert(
      fc.property(
        arbitraryGraph(),
        fc.array(damage, { maxLength: 4 }),
        fc.array(swap, { maxLength: 3 }),
        (graph, damages, swaps) => {
          const files = damagedFiles(writeProject(graph), damages, swaps);
          const read = open(files);
          const written = writeProject(read);
          // Every line that did not make it into the model is still there, word for word.
          for (const { file, text, line } of read.notes.setAside) {
            const original = (files[`data/${file}.jsonl`] ?? '').split('\n')[line - 1] ?? '';
            expect(original).toContain(text);
            expect(written[`data/${file}.jsonl`]?.split('\n')).toContain(text);
          }
          const lines = Object.entries(files)
            .filter(([name]) => name.endsWith('.jsonl'))
            .flatMap(([, text]) =>
              text
                .replace(/^\uFEFF/, '')
                .split('\n')
                .filter((line) => /[^ \t\r]/.test(line)),
            );
          const known = read.objects().length + read.links().length + read.notes.setAside.length;
          expect(known - (read.notes.rootReplaced ? 1 : 0)).toBe(lines.length);
        },
      ),
      { numRuns: 300 },
    );
  });

  it('what was written once is read and written again with the same bytes', async () => {
    await fc.assert(
      fc.property(
        arbitraryGraph(),
        fc.array(damage, { maxLength: 4 }),
        fc.array(swap, { maxLength: 3 }),
        (graph, damages, swaps) => {
          const read = open(damagedFiles(writeProject(graph), damages, swaps));
          // The replacement of the root is a change of its own.
          fc.pre(!read.notes.rootReplaced);
          const written = writeProject(read);
          expect(writeProject(open(written))).toEqual(written);
        },
      ),
      { numRuns: 300 },
    );
  });
});
