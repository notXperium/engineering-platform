import { referenceContributions, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import {
  allowsType,
  composeSchema,
  dataFileNames,
  schemaIndex,
  type SchemaContribution,
  type SchemaProblem,
  type TypeDef,
} from './index.ts';

const type = (id: string, more: Partial<TypeDef> = {}): TypeDef => ({
  id,
  module: 'test',
  file: `${id}s`,
  linkable: true,
  props: {},
  ...more,
});

function problemsOf(...added: SchemaContribution[]): readonly SchemaProblem[] {
  const composed = composeSchema([...referenceContributions, ...added]);
  return composed.ok ? [] : composed.problems;
}

describe('composeSchema', () => {
  it('puts kernel, core modules and other modules in this order', () => {
    const composed = composeSchema([
      { id: 'c', kind: 'integration', types: [type('from-integration')] },
      { id: 'b', kind: 'core', types: [type('from-core')] },
      { id: 'd', kind: 'optional', types: [type('from-optional')] },
      { id: 'a', kind: 'kernel', types: [type('from-kernel')] },
    ]);
    expect(composed.ok && composed.schema.types.map(({ id }) => id)).toEqual([
      'from-kernel',
      'from-core',
      'from-integration',
      'from-optional',
    ]);
  });

  it('gives a plain JSON value', () => {
    expect(JSON.parse(JSON.stringify(referenceSchema))).toEqual(referenceSchema);
  });

  it('lets a module extend a type and a relation of another one', () => {
    const composed = composeSchema([
      ...referenceContributions,
      {
        id: 'planning',
        kind: 'core',
        types: [type('task')],
        extendTypes: [{ type: 'element', props: { voltage: { type: 'number' } } }],
        extendRelations: [{ relation: 'concerns', from: ['task'] }],
      },
    ]);
    if (!composed.ok) throw new Error('not composed');
    const index = schemaIndex(composed.schema);
    expect(index.types.get('element')?.props).toMatchObject({
      voltage: { type: 'number' },
      label: { type: 'string' },
    });
    expect(index.relations.get('concerns')).toMatchObject({ from: ['note', 'task'], to: 'all' });
    // The contributions themselves stay as they are.
    expect(schemaIndex(referenceSchema).types.get('element')?.props).not.toHaveProperty('voltage');
  });

  it.each<[string, SchemaContribution, SchemaProblem]>([
    [
      'a type',
      { id: 'm', kind: 'core', types: [type('element', { file: 'x' })] },
      { code: 'duplicate', module: 'm', what: 'type', id: 'element' },
    ],
    [
      'a relation',
      {
        id: 'm',
        kind: 'core',
        relations: [{ id: 'contains', module: 'm', from: 'any', to: 'any', props: {} }],
      },
      { code: 'duplicate', module: 'm', what: 'relation', id: 'contains' },
    ],
    [
      'a metric',
      { id: 'm', kind: 'core', metrics: [{ id: 'mass', units: {}, aggregate: 'none' }] },
      { code: 'duplicate', module: 'm', what: 'metric', id: 'mass' },
    ],
    [
      'a property',
      {
        id: 'm',
        kind: 'optional',
        extendTypes: [{ type: 'element', props: { label: { type: 'text' } } }],
      },
      { code: 'duplicate', module: 'm', what: 'property', id: 'element.label' },
    ],
    [
      'a file',
      { id: 'm', kind: 'core', types: [type('x', { file: 'notes' })] },
      { code: 'duplicate', module: 'test', what: 'file', id: 'notes' },
    ],
    [
      'the file of the links',
      { id: 'm', kind: 'core', types: [type('link')] },
      { code: 'duplicate', module: 'test', what: 'file', id: 'links' },
    ],
    [
      'a prefix of keys',
      { id: 'm', kind: 'core', types: [type('x', { keyPrefix: 'EL' })] },
      { code: 'duplicate', module: 'test', what: 'key-prefix', id: 'EL' },
    ],
  ])('refuses %s that already exists', (_name, contribution, problem) => {
    expect(problemsOf()).toEqual([]);
    expect(problemsOf(contribution)).toEqual([problem]);
  });

  it('refuses extensions that lead nowhere', () => {
    expect(
      problemsOf({
        id: 'm',
        kind: 'core',
        extendTypes: [{ type: 'nothing', props: {} }],
        extendRelations: [{ relation: 'nothing' }, { relation: 'depends-on', from: ['view'] }],
      }),
    ).toEqual([
      { code: 'unknown-target', module: 'm', what: 'type', id: 'nothing' },
      { code: 'unknown-target', module: 'm', what: 'relation', id: 'nothing' },
      { code: 'not-linkable', module: 'm', what: 'type', id: 'view' },
    ]);
  });
});

describe('the schema answers', () => {
  it('which types may stand at an end', () => {
    const types = referenceSchema.types.map(({ id }) => id);
    const allowed = (end: Parameters<typeof allowsType>[1]) =>
      types.filter((id) => allowsType(referenceSchema, end, id));
    expect(allowed('all')).toEqual(types);
    expect(allowed('any')).toEqual(types.filter((id) => id !== 'view' && id !== 'variant'));
    expect(allowed(['note'])).toEqual(['note']);
    expect(allowsType(referenceSchema, 'all', 'gadget')).toBe(false);
  });

  it('which data files there are', () => {
    expect(dataFileNames(referenceSchema)).toEqual([
      'artifacts',
      'elements',
      'functions',
      'interfaces',
      'links',
      'notes',
      'requirements',
      'variants',
      'views',
    ]);
  });
});
