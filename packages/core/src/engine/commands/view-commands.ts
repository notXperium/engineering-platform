import * as z from 'zod';
import { propsOf } from '../../model/index.ts';
import { idInput } from '../command-input.ts';
import { issue, refuse } from '../command-error.ts';
import { defineCommand } from '../command.ts';
import { requireObject } from '../objects.ts';
import { nodesOf, VIEW_TYPE } from '../positions.ts';

const position = z.strictObject({
  x: z.int(),
  y: z.int(),
  w: z.int().min(1).optional(),
  h: z.int().min(1).optional(),
  collapsed: z.boolean().optional(),
});

/** Each position replaces the one before as a whole; null removes it. All others stay. */
export const setNodes = defineCommand({
  name: 'view.setNodes',
  module: 'kernel',
  input: z.strictObject({ view: idInput, nodes: z.record(idInput, position.nullable()) }),
  run(tx, { view: id, nodes }) {
    const view = requireObject(tx, id, 'view');
    if (view.type !== VIEW_TYPE || propsOf(view)['kind'] !== 'graph') {
      refuse('constraint', [
        issue('constraint', 'no-graph-view', { path: ['view'], objectId: id }),
      ]);
    }
    for (const [node, place] of Object.entries(nodes)) {
      if (place) requireObject(tx, node, 'nodes');
    }
    tx.putObject({ ...view, props: { ...propsOf(view), nodes: { ...nodesOf(view), ...nodes } } });
  },
  label: ({ nodes }) => ({
    key: 'command.view.set-nodes',
    params: { count: Object.keys(nodes).length },
  }),
});
