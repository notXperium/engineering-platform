import {
  propsOf,
  titleOf,
  type Finding,
  type ModelObject,
  type RuleDef,
} from '@platform/core/model';
import { faultyFields, kindOf } from './artifact.ts';
import { ARTIFACT } from './schema.ts';

/** With the folder of the project in front, some programs on Windows take no longer one. */
const LONG_PATH = 150;

const pathTooLong: RuleDef = {
  id: 'resources.path-too-long',
  evaluate: (graph) => {
    const isLong = (artifact: ModelObject): boolean => {
      const { path } = propsOf(artifact);
      return typeof path === 'string' && path.length > LONG_PATH;
    };
    return graph
      .objects(ARTIFACT)
      .filter(isLong)
      .map((artifact): Finding => ({
        rule: pathTooLong.id,
        severity: 'warning',
        objects: [artifact.id],
        message: { key: 'finding.path-too-long', params: { name: titleOf(artifact) ?? '' } },
      }));
  },
};

/** An unknown or missing kind is a faulty field like any other; the kernel reports that. */
const artifactFields: RuleDef = {
  id: 'resources.artifact-fields',
  evaluate: (graph) =>
    graph
      .objects(ARTIFACT)
      .filter((artifact) => kindOf(artifact) && faultyFields(artifact).length > 0)
      .map(({ id }): Finding => ({
        rule: artifactFields.id,
        severity: 'problem',
        objects: [id],
        message: { key: 'finding.artifact-fields' },
      })),
};

export const rules: readonly RuleDef[] = [pathTooLong, artifactFields];
