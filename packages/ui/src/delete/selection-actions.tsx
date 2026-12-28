import { ShowInGraph } from '../graph/show-in-graph.tsx';
import { DeleteSelection } from './delete-selection.tsx';

/** Actions for what is selected that work in every view, as long as a project is open. */
export function SelectionActions() {
  return (
    <>
      <ShowInGraph />
      <DeleteSelection />
    </>
  );
}
