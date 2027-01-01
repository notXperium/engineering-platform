// The type "artifact" and the relation "has-file" (01-datenschema.md, sections 7.9 and 8).

import type { RelationDef, TypeDef } from '@platform/core/model';

const module = 'resources';

export const ARTIFACT = 'artifact';

/** Longer addresses are refused. */
const MAX_ADDRESS = 2000;

export const artifactType: TypeDef = {
  id: ARTIFACT,
  module,
  file: 'artifacts',
  keyPrefix: 'FILE',
  linkable: true,
  // So nobody can enter a path to which there is no file.
  managed: [
    'title',
    'props.kind',
    'props.path',
    'props.size',
    'props.hash',
    'props.url',
    'props.members',
  ],
  // Which of them an artifact has depends on its kind, see artifact.ts.
  props: {
    kind: { type: 'enum', values: ['file', 'bundle', 'url', 'cloud', 'repo'], required: true },
    path: { type: 'string' },
    size: { type: 'integer', min: 0, format: 'bytes' },
    hash: { type: 'string', hidden: true },
    url: { type: 'string', max: MAX_ADDRESS },
    members: {
      type: 'list',
      hidden: true,
      of: {
        type: 'object',
        fields: {
          hash: { type: 'string', required: true },
          path: { type: 'string', required: true },
          size: { type: 'integer', min: 0, required: true },
        },
      },
    },
  },
};

export const hasFile: RelationDef = {
  id: 'has-file',
  module,
  from: 'any',
  to: [ARTIFACT],
  props: {
    role: { type: 'enum', values: ['original', 'export', 'document'], required: true },
  },
};
