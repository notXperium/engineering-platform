import { fixedId, loadEdgeCases, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import {
  createGraph,
  readProject,
  writeDataFile,
  writeProject,
  type ModelObject,
  type ProjectFiles,
} from './index.ts';

const root = fixedId(1);

function rewrite(files: ProjectFiles): ProjectFiles {
  const result = readProject(files, referenceSchema);
  if (!result.ok) throw new Error(result.problem.code);
  return writeProject(result.graph);
}

/** The line of the root element after reading and writing it. */
function rewriteRoot(fields: string): string | undefined {
  const line = `{"id":"${root}","type":"element","key":"EL-001","title":"Device"${fields}}`;
  return rewrite(filesWith(line))['data/elements.jsonl']?.replace(
    `{"id":"${root}","type":"element","key":"EL-001","title":"Device"`,
    '',
  );
}

function filesWith(...elements: string[]): ProjectFiles {
  return {
    'project.json': JSON.stringify({
      formatVersion: 1,
      id: fixedId(0),
      title: 'P',
      root,
      phases: [{ title: 'Concept', id: 'concept' }],
    }),
    'schema.json': '{}',
    'data/elements.jsonl': `${elements.join('\n')}\n`,
  };
}

describe('the order of keys', () => {
  it('takes {"10":1,"9":2} as written correctly and {"9":2,"10":1} as wrong', () => {
    const files = loadEdgeCases();
    const right = files['data/elements.jsonl'] ?? '';
    expect(right).toContain('"x":{"10":1,"9":2}');
    const wrong = right.replace('"x":{"10":1,"9":2}', '"x":{"9":2,"10":1}');
    expect(rewrite(files)['data/elements.jsonl']).toBe(right);
    expect(rewrite({ ...files, 'data/elements.jsonl': wrong })['data/elements.jsonl']).toBe(right);
  });

  it('follows UTF-16 code units on every level, not the locale and not the code points', () => {
    expect(rewriteRoot(',"props":{"x":{"ｚ":1,"b":1,"😀":1,"a":{"9":1,"10":1},"Z":1,"ä":1}}')).toBe(
      ',"props":{"x":{"Z":1,"a":{"10":1,"9":1},"b":1,"ä":1,"😀":1,"ｚ":1}}}\n',
    );
  });

  it('puts unknown fields behind the known ones', () => {
    expect(rewriteRoot(',"9":1,"10":1,"aaa":1,"description":"D","props":{"label":"L"}')).toBe(
      ',"props":{"label":"L"},"description":"D","10":1,"9":1,"aaa":1}\n',
    );
  });

  it('is the same in the indented files', () => {
    const files = filesWith();
    const project = `${files['project.json']?.slice(0, -1)},"b":{"9":[{"9":1,"10":[]},[2,1]],"10":1}}`;
    expect(rewrite({ ...files, 'project.json': project })['project.json']).toBe(`{
  "formatVersion": 1,
  "id": "${fixedId(0)}",
  "title": "P",
  "root": "${root}",
  "phases": [
    {
      "id": "concept",
      "title": "Concept"
    }
  ],
  "counters": {
    "EL": 1
  },
  "b": {
    "10": 1,
    "9": [
      {
        "9": 1
      },
      [
        2,
        1
      ]
    ]
  }
}
`);
  });

  it('keeps a key named "__proto__"', () => {
    expect(rewriteRoot(',"props":{"x":{"__proto__":{"a":1}},"__proto__":2},"__proto__":3')).toBe(
      ',"props":{"__proto__":2,"x":{"__proto__":{"a":1}}},"__proto__":3}\n',
    );
  });
});

describe('what is left out', () => {
  it.each([
    ['empty values, also inside unknown fields', '"x":[null,"",[],{},{"a":null}],"y":{"z":[[]]}'],
    ['empty known fields', '"description":"","variants":[],"props":{},"status":null'],
    ['the default of a number', '"props":{"quantity":1}'],
  ])('%s', (_name, fields) => {
    expect(rewriteRoot(`,${fields}`)).toBe('}\n');
  });

  it('a share of its own as the basis of a quantity', () => {
    const mass = '"mass":{"unit":"g","value":1';
    expect(rewriteRoot(`,"props":{"metrics":{${mass},"basis":"own"}}}`)).toBe(
      `,"props":{"metrics":{${mass}}}}}\n`,
    );
  });

  it('"false" in a known field, but not in an unknown one', () => {
    const view = (id: number, node: string): string =>
      `{"id":"${fixedId(id)}","type":"view","title":"V","props":{"kind":"graph","nodes":{"${root}":${node}}}}`;
    const files = {
      ...filesWith(),
      'data/views.jsonl': view(5, '{"collapsed":false,"x":0,"y":0}'),
    };
    expect(rewrite(files)['data/views.jsonl']).toBe(`${view(5, '{"x":0,"y":0}')}\n`);
    expect(rewriteRoot(',"x":[false,0]')).toBe(',"x":[false,0]}\n');
  });

  it('the default currency', () => {
    const files = filesWith();
    const withCurrency = (currency: string): string | undefined => {
      const project = files['project.json']?.replace('{', `{"currency":"${currency}",`) ?? '';
      return rewrite({ ...files, 'project.json': project })['project.json'];
    };
    expect(withCurrency('EUR')).not.toContain('currency');
    expect(withCurrency('USD')).toContain('  "currency": "USD",\n  "counters"');
  });

  it('a file without lines', () => {
    const files = { ...filesWith(), 'data/notes.jsonl': '\n\n' };
    expect(Object.keys(rewrite(files))).toEqual([
      'project.json',
      'schema.json',
      'data/elements.jsonl',
    ]);
  });
});

it('there is no content for a data file nobody knows', () => {
  const result = readProject(filesWith(), referenceSchema);
  if (!result.ok) throw new Error(result.problem.code);
  expect(writeDataFile(result.graph, 'elements')).toContain('EL-001');
  expect(writeDataFile(result.graph, 'notes')).toBeUndefined();
  expect(writeDataFile(result.graph, 'gadgets')).toBeUndefined();
});

describe('sets, texts and numbers', () => {
  it('sorts sets and removes repetitions, but keeps the order of other lists', () => {
    expect(rewriteRoot(',"props":{"disciplines":["software","electronics","software"]}')).toBe(
      ',"props":{"disciplines":["electronics","software"]}}\n',
    );
    expect(rewriteRoot(',"x":[3,1,3]')).toBe(',"x":[3,1,3]}\n');
  });

  it('writes texts in NFC with LF', () => {
    expect(rewriteRoot(',"description":"a\\u0308\\r\\nb\\rc"')).toBe(
      ',"description":"ä\\nb\\nc"}\n',
    );
  });

  it('writes characters outside ASCII as they are, and half characters as escapes', () => {
    expect(rewriteRoot(',"description":"\\u00d7 \\ud83d\\ude00 \\ud83d \\u0001"')).toBe(
      ',"description":"× 😀 \\ud83d \\u0001"}\n',
    );
  });

  it('writes the shortest number', () => {
    expect(rewriteRoot(',"x":[1.0,1.50,-0,1e2,0.10000000000000001,1E21,5e-324]')).toBe(
      ',"x":[1,1.5,0,100,0.1,1e+21,5e-324]}\n',
    );
  });
});

describe('records that come from the program', () => {
  it('stand in the graph in the same form as records that were read', () => {
    const object: ModelObject = {
      id: root,
      type: 'element',
      title: 'a\u0308',
      props: { quantity: 1, disciplines: ['software', 'mechanical'], label: '' },
      key: 'EL-001',
    };
    const project = { formatVersion: 1, id: fixedId(0), title: 'P', root, phases: [] };
    const graph = createGraph({ schema: referenceSchema, project, objects: [object] });
    expect(graph.object(root)).toEqual({
      id: root,
      type: 'element',
      title: 'ä',
      key: 'EL-001',
      props: { disciplines: ['mechanical', 'software'] },
    });
    expect(graph.project).not.toHaveProperty('phases');
  });
});
