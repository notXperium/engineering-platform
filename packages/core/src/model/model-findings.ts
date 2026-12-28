// The findings that need nothing but the kernel (03-module.md, section 2).
// Reading a project reports them; as rules they are evaluated again later.

import type { Finding } from './finding.ts';
import type { GraphReader } from './graph.ts';
import type { Id } from './identifiers.ts';
import { compareText, type JsonValue } from './json.ts';
import { PROJECT_FILE, SCHEMA_FILE } from './project-files.ts';
import {
  keyOf,
  linkFields,
  objectFields,
  projectFields,
  propsOf,
  type Link,
  type ModelObject,
} from './record.ts';
import { schemaIndex, type PropDefs } from './schema.ts';
import {
  fieldOf,
  linkViolations,
  objectViolations,
  projectViolations,
  type Violation,
} from './violation.ts';

type FindingRule = (graph: GraphReader) => readonly Finding[];

/** Every line that was set aside, and every data file nobody knows. */
export const damagedLineFindings: FindingRule = ({ notes }) => [
  ...notes.setAside.map(({ file, line, reason }): Finding => {
    const name = `${file}.jsonl`;
    return {
      rule: 'kernel.damaged-line',
      severity: 'problem',
      objects: [],
      source: { file: name, line },
      message: { key: `finding.damaged-line.${reason}`, params: { file: name, line } },
    };
  }),
  ...notes.unknownFiles.map((file): Finding => {
    const name = `${file}.jsonl`;
    return {
      rule: 'kernel.unknown-file',
      severity: 'problem',
      objects: [],
      source: { file: name },
      message: { key: 'finding.unknown-file', params: { file: name } },
    };
  }),
];

export const rootReplacedFindings: FindingRule = ({ notes, project }) =>
  notes.rootReplaced
    ? [
        {
          rule: 'kernel.root-replaced',
          severity: 'problem',
          objects: [project.root],
          message: { key: 'finding.root-replaced' },
        },
      ]
    : [];

/** One finding per field, however many places in it do not fit. */
export const faultyFieldFindings: FindingRule = (graph) => {
  const report = (
    violations: readonly Violation[],
    about: Pick<Finding, 'objects' | 'source'>,
    params: Readonly<Record<string, string>> = {},
  ): Finding[] => {
    // A view may name the position of an object whose line was set aside. That
    // line is reported; "replace or clear the field" would cost all positions.
    const faulty = violations.filter(({ code }) => code !== 'missing-object-of-entry');
    return [...new Set(faulty.map(fieldOf))].map((field) => ({
      rule: 'kernel.faulty-field',
      severity: 'problem',
      ...about,
      message: { key: 'finding.faulty-field', params: { field, ...params } },
    }));
  };
  return [
    ...report(projectViolations(graph.project), { objects: [], source: { file: PROJECT_FILE } }),
    ...graph
      .objects()
      .flatMap((object) => report(objectViolations(graph, object), { objects: [object.id] })),
    ...graph
      .links()
      .flatMap((link) =>
        report(linkViolations(graph, link), { objects: endsOf(link) }, { link: link.id }),
      ),
  ];
};

/** One finding per key, with all objects that carry it. */
export const duplicateKeyFindings: FindingRule = (graph) => {
  const keys = new Set(graph.objects().flatMap((object) => keyOf(object) ?? []));
  return [...keys]
    .map((key) => ({ key, objects: graph.objectsWithKey(key).map(({ id }) => id) }))
    .filter(({ objects }) => objects.length > 1)
    .sort((a, b) => compareText(a.key, b.key))
    .map(({ key, objects }) => ({
      rule: 'kernel.duplicate-key',
      severity: 'warning',
      objects,
      message: { key: 'finding.duplicate-key', params: { key } },
    }));
};

export const unknownFieldFindings: FindingRule = (graph) => {
  const { types, relations } = schemaIndex(graph.schema);
  const report = (
    fields: readonly string[],
    about: Pick<Finding, 'objects' | 'source'>,
    params: Readonly<Record<string, string>> = {},
  ): Finding[] =>
    fields.map((field) => ({
      rule: 'kernel.unknown-field',
      severity: 'info',
      ...about,
      message: { key: 'finding.unknown-field', params: { field, ...params } },
    }));
  return [
    ...report(unknownNames(graph.project, projectFields), {
      objects: [],
      source: { file: PROJECT_FILE },
    }),
    ...report(Object.keys(graph.notes.schemaExtension), {
      objects: [],
      source: { file: SCHEMA_FILE },
    }),
    ...graph.objects().flatMap((object) => {
      const props = types.get(object.type)?.props ?? {};
      return report(unknownFields(object, objectFields, props), { objects: [object.id] });
    }),
    ...graph.links().flatMap((link) => {
      const props = relations.get(link.type)?.props ?? {};
      const fields = unknownFields(link, linkFields, props);
      return report(fields, { objects: endsOf(link) }, { link: link.id });
    }),
  ];
};

/** All findings of the kernel, the most serious first. */
export function modelFindings(graph: GraphReader): readonly Finding[] {
  return [
    ...rootReplacedFindings(graph),
    ...damagedLineFindings(graph),
    ...faultyFieldFindings(graph),
    ...duplicateKeyFindings(graph),
    ...unknownFieldFindings(graph),
  ];
}

/** A link is no object; its finding points to what it connects. */
function endsOf(link: Link): readonly Id[] {
  return [link.source, link.target];
}

function unknownFields(
  record: ModelObject | Link,
  known: readonly string[],
  props: PropDefs,
): readonly string[] {
  return [
    ...unknownNames(record, known),
    ...unknownNames(propsOf(record), Object.keys(props)).map((name) => `props.${name}`),
  ];
}

function unknownNames(
  record: Readonly<Record<string, JsonValue | undefined>>,
  known: readonly string[],
): readonly string[] {
  return Object.keys(record).filter((name) => !known.includes(name));
}
