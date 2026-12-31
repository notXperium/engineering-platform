import type { Id } from '@platform/core/model';
import { StructureTree, useGraph } from '@platform/ui';
import { useMemo } from 'react';
import { unplacedElements } from '../model/index.ts';

const move = (id: Id, parent: Id | null) => ({ name: 'element.move', input: { id, parent } });
const create = (title: string) => ({ name: 'element.create', input: { title } });

/** The elements as a tree, and below it those that nobody has placed yet. */
export function StructureView() {
  const graph = useGraph();
  const unplaced = useMemo(() => unplacedElements.run(graph), [graph]);
  return (
    <StructureTree unplaced={unplaced} move={move} create={create} newAction="object.new-element" />
  );
}
