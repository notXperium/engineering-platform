import { fixedId, loadSampleProject, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import {
  createGraph,
  fieldOf,
  linkViolations,
  modelFindings,
  newViolations,
  objectViolations,
  projectViolations,
  readProject,
  type JsonObject,
  type JsonValue,
  type Link,
  type ModelObject,
  type Project,
  type Violation,
} from './index.ts';

const root = fixedId(1);
const variant = fixedId(2);
const link = fixedId(50);

const project: Project = {
  formatVersion: 1,
  id: fixedId(0),
  title: 'P',
  root,
  phases: [{ id: 'concept', title: 'Concept' }],
  currency: 'USD',
};

const graph = createGraph({
  schema: referenceSchema,
  project,
  objects: [
    { id: root, type: 'element', key: 'EL-001', title: 'Root' },
    { id: variant, type: 'variant', title: 'V' },
  ],
});

/** Path, kind and value of each violation in one line. */
function short(violations: readonly Violation[]): string[] {
  return violations.map(({ path, code, value }) =>
    [path.join('.'), code, ...(value === undefined ? [] : [JSON.stringify(value)])].join(' '),
  );
}

function check(object: Partial<ModelObject> & { type: string }): string[] {
  const extended = graph.with({ putObjects: [{ id: fixedId(9), ...object }] });
  const found = extended.object(fixedId(9));
  return found ? short(objectViolations(extended, found)) : [];
}

const element = (props: JsonObject): string[] =>
  check({ type: 'element', key: 'EL-009', title: 'E', props });
const view = (props: JsonObject): string[] =>
  check({ type: 'view', title: 'V', props: { kind: 'graph', ...props } });

describe('the common fields of an object', () => {
  it('need a title of one line with at most 200 characters', () => {
    const title = (value: JsonValue): string[] =>
      check({ type: 'function', key: 'FN-001', title: value });
    expect(title('T'.repeat(200))).toEqual([]);
    expect(title('')).toEqual(['title required']);
    expect(title(7)).toEqual(['title wrong-type 7']);
    expect(title(' a')).toEqual(['title wrong-form " a"']);
    expect(title('a\nb')).toEqual(['title wrong-form "a\\nb"']);
    expect(title('T'.repeat(201))).toEqual([`title too-long "${'T'.repeat(201)}"`]);
  });

  it('need a key exactly if the type has a prefix', () => {
    const key = (type: string, value: JsonValue): string[] =>
      check({ type, title: 'T', key: value });
    expect(key('element', 'EL-1024')).toEqual([]);
    expect(key('element', '')).toEqual(['key required']);
    expect(key('element', 'FN-001')).toEqual(['key wrong-form "FN-001"']);
    expect(key('element', 'EL-12')).toEqual(['key wrong-form "EL-12"']);
    expect(key('element', 12)).toEqual(['key wrong-type 12']);
    expect(key('variant', 'V-001')).toEqual(['key not-allowed "V-001"']);
  });

  it('need a status exactly if the type has a list', () => {
    const requirement = { type: 'requirement', key: 'REQ-001', title: 'T' };
    expect(check({ ...requirement, status: 'approved' })).toEqual([]);
    expect(check(requirement)).toEqual(['status required']);
    expect(check({ ...requirement, status: 'done' })).toEqual(['status unknown-choice "done"']);
    expect(check({ type: 'variant', title: 'T', status: 'draft' })).toEqual([
      'status not-allowed "draft"',
    ]);
  });

  it('name variants that exist', () => {
    const variants = (value: JsonValue): string[] =>
      check({ type: 'function', key: 'FN-001', title: 'T', variants: value });
    expect(variants([variant])).toEqual([]);
    expect(variants([])).toEqual([]);
    expect(variants(variant)).toEqual([`variants wrong-type "${variant}"`]);
    expect(variants([root])).toEqual([`variants.0 missing-object "${root}"`]);
    expect(variants(['x', variant])).toEqual(['variants.1 wrong-form "x"']);
  });

  it('describe the origin and the text in the right form', () => {
    const base = { type: 'variant', title: 'T' };
    expect(check({ ...base, origin: { kind: 'import', source: 'bom' } })).toEqual([]);
    expect(check({ ...base, origin: 'ai' })).toEqual(['origin wrong-type "ai"']);
    expect(check({ ...base, origin: { kind: 'x' } })).toEqual(['origin.kind unknown-choice "x"']);
    expect(check({ ...base, description: ['a'] })).toEqual(['description wrong-type ["a"]']);
    expect(check({ ...base, props: 'a' })).toEqual(['props wrong-type "a"']);
  });

  it('do not matter for a type that nobody knows', () => {
    expect(check({ type: 'gadget' })).toEqual(['type unknown-choice "gadget"']);
  });
});

describe('the properties, by data type', () => {
  it('string', () => {
    expect(element({ label: 'x'.repeat(40) })).toEqual([]);
    expect(element({ label: 'x'.repeat(41) })).toEqual([
      `props.label too-long "${'x'.repeat(41)}"`,
    ]);
    expect(element({ label: true })).toEqual(['props.label wrong-type true']);
  });

  it('text', () => {
    const requirement = { type: 'requirement', key: 'REQ-001', title: 'T', status: 'draft' };
    expect(check({ ...requirement, props: { rationale: ' several\n\nlines ' } })).toEqual([]);
    expect(check({ ...requirement, props: { rationale: 3 } })).toEqual([
      'props.rationale wrong-type 3',
    ]);
  });

  it('integer', () => {
    expect(element({ quantity: 4 })).toEqual([]);
    expect(element({ quantity: 0 })).toEqual(['props.quantity too-small 0']);
    expect(element({ quantity: 1.5 })).toEqual(['props.quantity wrong-type 1.5']);
    expect(element({ quantity: '4' })).toEqual(['props.quantity wrong-type "4"']);
  });

  it('datetime', () => {
    const note = (date: JsonValue): string[] =>
      check({ type: 'note', title: 'N', props: { date } });
    expect(note('2024-02-29T23:59:59Z')).toEqual([]);
    expect(note('2000-02-29T00:00:00Z')).toEqual([]);
    expect(note(null)).toEqual(['props.date required']);
    expect(note(5)).toEqual(['props.date wrong-type 5']);
    for (const wrong of [
      '2023-02-29T00:00:00Z',
      '1900-02-29T00:00:00Z',
      '2026-13-01T00:00:00Z',
      '2026-00-01T00:00:00Z',
      '2026-04-31T00:00:00Z',
      '2026-04-00T00:00:00Z',
      '2026-04-01T24:00:00Z',
      '2026-04-01T00:60:00Z',
      '2026-04-01T00:00:00+01:00',
      '2026-04-01T00:00:00.000Z',
      '2026-04-01 00:00:00Z',
      '2026-04-01',
    ]) {
      expect(note(wrong)).toEqual([`props.date wrong-form "${wrong}"`]);
    }
  });

  it('date, number and boolean', () => {
    const props = {
      on: { type: 'date' },
      factor: { type: 'number' },
      isOpen: { type: 'boolean' },
    } as const;
    const types = referenceSchema.types.map((type) =>
      type.id === 'element' ? { ...type, props } : type,
    );
    const schema = { ...referenceSchema, types };
    const violations = (value: JsonObject): string[] => {
      const object = { id: root, type: 'element', key: 'EL-001', title: 'E', props: value };
      const extended = createGraph({ schema, project, objects: [object] });
      return extended.objects().flatMap((found) => short(objectViolations(extended, found)));
    };
    expect(violations({ on: '2024-02-29', factor: 0.5, isOpen: true })).toEqual([]);
    expect(violations({ on: '2023-02-29' })).toEqual(['props.on wrong-form "2023-02-29"']);
    expect(violations({ on: '2024-02-29T00:00:00Z' })).toEqual([
      'props.on wrong-form "2024-02-29T00:00:00Z"',
    ]);
    expect(violations({ factor: '1', isOpen: 1 })).toEqual([
      'props.factor wrong-type "1"',
      'props.isOpen wrong-type 1',
    ]);
  });

  it('enum and list', () => {
    expect(element({ disciplines: ['software', 'electronics'] })).toEqual([]);
    expect(element({ disciplines: 'software' })).toEqual([
      'props.disciplines wrong-type "software"',
    ]);
    expect(element({ disciplines: ['software', 'chemistry', 7] })).toEqual([
      'props.disciplines.0 wrong-type 7',
      'props.disciplines.1 unknown-choice "chemistry"',
    ]);
  });

  it('phase', () => {
    expect(element({ phase: 'concept' })).toEqual([]);
    expect(element({ phase: 'release' })).toEqual(['props.phase unknown-phase "release"']);
    expect(element({ phase: 1 })).toEqual(['props.phase wrong-type 1']);
  });

  it('ref', () => {
    expect(view({ scope: root })).toEqual([]);
    expect(view({ scope: variant })).toEqual([`props.scope missing-object "${variant}"`]);
    expect(view({ scope: fixedId(77) })).toEqual([`props.scope missing-object "${fixedId(77)}"`]);
    expect(view({ scope: 'EL-001' })).toEqual(['props.scope wrong-form "EL-001"']);
    expect(view({ scope: 1 })).toEqual(['props.scope wrong-type 1']);
  });

  it('map with ids and object', () => {
    const at = { x: 0, y: -5 };
    expect(view({ nodes: { [root]: { ...at, w: 1, h: 1, collapsed: true } } })).toEqual([]);
    expect(view({ nodes: [at] })).toEqual(['props.nodes wrong-type [{"x":0,"y":-5}]']);
    expect(view({ nodes: { [root]: { x: 0, w: 0, z: 1 } } })).toEqual([
      `props.nodes.${root}.y required`,
      `props.nodes.${root}.w too-small 0`,
      `props.nodes.${root}.z unknown-subfield 1`,
    ]);
    expect(view({ nodes: { [root]: 5 } })).toEqual([`props.nodes.${root} wrong-type 5`]);
    expect(view({ nodes: { x: at } })).toEqual(['props.nodes.x wrong-form "x"']);
    expect(view({ nodes: { [fixedId(77)]: at } })).toEqual([
      `props.nodes.${fixedId(77)} missing-object-of-entry "${fixedId(77)}"`,
    ]);
  });

  it('quantity of a metric', () => {
    const metrics = (value: JsonObject): string[] => element({ metrics: value });
    expect(
      metrics({
        mass: { unit: 'kg', value: 1.5, basis: 'total' },
        power: { unit: 'mW', value: 0, basis: 'own' },
        cost: { unit: 'USD', value: 3 },
      }),
    ).toEqual([]);
    expect(metrics({ mass: { unit: 'W', value: 1 } })).toEqual([
      'props.metrics.mass.unit wrong-unit "W"',
    ]);
    // The currency of the project counts, not the one in the schema.
    expect(metrics({ cost: { unit: 'EUR', value: 1 } })).toEqual([
      'props.metrics.cost.unit wrong-unit "EUR"',
    ]);
    expect(metrics({ mass: { value: 1, basis: 'half', note: 'x' } })).toEqual([
      'props.metrics.mass.unit required',
      'props.metrics.mass.basis unknown-choice "half"',
      'props.metrics.mass.note unknown-subfield "x"',
    ]);
    expect(metrics({ mass: 12 })).toEqual(['props.metrics.mass wrong-type 12']);
    expect(metrics({ constructor: { unit: 'g', value: 1 } })).toEqual([
      'props.metrics.constructor unknown-metric {"unit":"g","value":1}',
    ]);
  });

  it('unknown properties are no violation', () => {
    expect(element({ constructor: 1, legacy: { a: 1 } })).toEqual([]);
  });
});

describe('links and the project', () => {
  const checkLink = (fields: Partial<Link>): string[] => {
    const full = { id: link, type: 'connects', source: root, target: variant, ...fields };
    const extended = graph.with({ putLinks: [full] });
    const found = extended.link(link);
    return found ? short(linkViolations(extended, found)) : [];
  };

  it('check the fields of a link', () => {
    expect(checkLink({ variants: [variant], props: { port: 'J4', extra: 1 } })).toEqual([]);
    expect(checkLink({ props: { port: 4 } })).toEqual(['props.port wrong-type 4']);
    expect(checkLink({ props: { role: 'r'.repeat(31) } })[0]).toMatch(/^props.role too-long/);
    expect(checkLink({ variants: [root] })).toEqual([`variants.0 missing-object "${root}"`]);
    expect(checkLink({ review: { state: 'x' } })).toEqual([]);
    expect(checkLink({ review: 'x' })).toEqual(['review wrong-type "x"']);
    expect(checkLink({ type: 'likes' })).toEqual(['type unknown-choice "likes"']);
  });

  it('check the fields of the project', () => {
    const changed = (fields: JsonObject): string[] =>
      short(
        projectViolations(
          createGraph({ schema: referenceSchema, project: { ...project, ...fields } }).project,
        ),
      );
    expect(changed({})).toEqual([]);
    expect(
      changed({
        phase: 'concept',
        modules: { enabled: ['electronics'], hidden: ['planning'] },
        counters: { EL: 3 },
      }),
    ).toEqual([]);
    expect(changed({ title: null, phases: null })).toEqual(['title required', 'phases required']);
    expect(changed({ phase: 'release' })).toEqual(['phase unknown-phase "release"']);
    expect(changed({ phases: [{ id: 'Not This', title: 'x' }, { title: 'y' }] })).toEqual([
      'phases.1.id required',
      'phases.0.id wrong-form "Not This"',
    ]);
    expect(changed({ currency: 'usd' })).toEqual(['currency wrong-form "usd"']);
    expect(changed({ modules: { hidden: 'planning', other: 1 } })).toEqual([
      'modules.hidden wrong-type "planning"',
      'modules.other unknown-subfield 1',
    ]);
    expect(changed({ counters: { EL: 'x' } })).toEqual(['counters.EL wrong-type "x"']);
  });
});

describe('comparing before and after', () => {
  const at = (quantity: JsonValue, title: JsonValue = 'E'): readonly Violation[] => {
    const object = { id: root, type: 'element', key: 'EL-001', title, props: { quantity } };
    const changed = graph.with({ putObjects: [object] });
    const found = changed.object(root);
    return found ? objectViolations(changed, found) : [];
  };

  it('finds what is new, and only that', () => {
    expect(newViolations(at('two'), at('two', 'New title'))).toEqual([]);
    expect(newViolations(at('two'), at(2))).toEqual([]);
    expect(newViolations(at('two'), at(null))).toEqual([]);
    expect(short(newViolations(at('two'), at('three')))).toEqual([
      'props.quantity wrong-type "three"',
    ]);
    expect(short(newViolations(at('two'), at('two', 7)))).toEqual(['title wrong-type 7']);
    expect(short(newViolations([], at(0)))).toEqual(['props.quantity too-small 0']);
  });

  it('does not take a violation for new that only moved within its list', () => {
    const elementWith = (disciplines: JsonValue): readonly Violation[] => {
      const object = {
        id: root,
        type: 'element',
        key: 'EL-001',
        title: 'E',
        props: { disciplines },
      };
      const changed = graph.with({ putObjects: [object] });
      return changed.objects('element').flatMap((found) => objectViolations(changed, found));
    };
    const old = elementWith(['zzz']);
    expect(newViolations(old, elementWith(['zzz', 'electronics']))).toEqual([]);
    expect(short(newViolations(old, elementWith(['zzz', 'electronics', 'yyy'])))).toEqual([
      'props.disciplines.1 unknown-choice "yyy"',
    ]);

    const table = (...widths: number[]): readonly Violation[] => {
      const columns = widths.map((width) => ({ field: 'title', width }));
      const view = { id: fixedId(9), type: 'view', title: 'V', props: { kind: 'table', columns } };
      const changed = graph.with({ putObjects: [view] });
      return changed.objects('view').flatMap((found) => objectViolations(changed, found));
    };
    expect(newViolations(table(5, 0), table(0, 5, 5))).toEqual([]);
    // Once more the same is one more than before.
    expect(short(newViolations(table(5, 0), table(0, 5, 0)))).toEqual([
      'props.columns.2.width too-small 0',
    ]);
    // A key that looks like a position is none.
    const nodes = (key: string): Violation => ({ path: ['props', 'nodes', key], code: 'required' });
    expect(newViolations([nodes('1')], [nodes('2')])).toEqual([nodes('2')]);
  });

  it('names the field as the user sees it', () => {
    const fields = [['title'], ['props', 'metrics', 'mass', 'unit'], ['props'], ['variants', '0']];
    expect(fields.map((path) => fieldOf({ path, code: 'required' }))).toEqual([
      'title',
      'props.metrics',
      'props',
      'variants',
    ]);
  });
});

describe('findings', () => {
  function findingsAfter(change: (files: Record<string, string>) => void) {
    const files: Record<string, string> = { ...loadSampleProject() };
    change(files);
    const result = readProject(files, referenceSchema);
    if (!result.ok) throw new Error(result.problem.code);
    expect(modelFindings(result.graph)).toEqual(result.findings);
    return result.findings;
  }

  it('report a field of a link with both ends', () => {
    const findings = findingsAfter((files) => {
      files['data/links.jsonl'] = (files['data/links.jsonl'] ?? '').replace(
        '"props":{"port":"GPIO4, GPIO2"',
        '"note":"n","props":{"port":4',
      );
    });
    const about = {
      objects: ['01MA82VKTK0MBJ48RZ4M0JJDVK', '01MA81X91E69SN4Z8E7VR4713V'],
    };
    const params = { link: '01MA84NPQ9FH5ZF1Q2PDS2AJM3' };
    expect(findings).toEqual([
      {
        rule: 'kernel.faulty-field',
        severity: 'problem',
        ...about,
        message: { key: 'finding.faulty-field', params: { field: 'props.port', ...params } },
      },
      {
        rule: 'kernel.unknown-field',
        severity: 'info',
        ...about,
        message: { key: 'finding.unknown-field', params: { field: 'note', ...params } },
      },
    ]);
  });

  it('report the project files by their names', () => {
    const findings = findingsAfter((files) => {
      files['project.json'] = (files['project.json'] ?? '').replace(
        '{',
        '{"legacy":1,"phase":"x",',
      );
      files['schema.json'] = '{"metrics":{"battery-life":{"unit":"h"}}}';
    });
    expect(findings).toMatchObject([
      { rule: 'kernel.faulty-field', objects: [], source: { file: 'project.json' } },
      { rule: 'kernel.unknown-field', objects: [], source: { file: 'project.json' } },
      { rule: 'kernel.unknown-field', objects: [], source: { file: 'schema.json' } },
    ]);
  });

  it('report a data file nobody knows, which is never written', () => {
    const findings = findingsAfter((files) => {
      files['data/tasks.jsonl'] = '{"id":"x"}\n';
      files['data/readme.txt'] = 'no data file';
      files['pending.json'] = '{}';
    });
    expect(findings).toEqual([
      {
        rule: 'kernel.unknown-file',
        severity: 'problem',
        objects: [],
        source: { file: 'tasks.jsonl' },
        message: { key: 'finding.unknown-file', params: { file: 'tasks.jsonl' } },
      },
    ]);
  });

  it('do not blame a view for the position of an element whose line is damaged', () => {
    const findings = findingsAfter((files) => {
      files['data/elements.jsonl'] = (files['data/elements.jsonl'] ?? '').replace(
        '{"id":"01MA81X91E69SN4Z8E7VR4713V"',
        '{"id":"01MA81X91E69SN4Z8E7VR4713V',
      );
    });
    expect(new Set(findings.map(({ rule }) => rule))).toEqual(new Set(['kernel.damaged-line']));
  });
});
