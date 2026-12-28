import { frameTexts } from '@platform/texts';
import { EmptyState } from '../components/empty-state.tsx';
import { ReferenceMenu } from '../context-menu/reference-menu.tsx';
import { InspectorContent } from '../inspector/inspector-content.tsx';
import { useSelection } from '../state/context.ts';
import { zone } from './zones.ts';

/** The right panel (docs/design.md, 7.4). */
export function Inspector() {
  const selection = useSelection();
  return (
    <aside
      className="inspector focus-inside"
      aria-label={frameTexts.inspector}
      tabIndex={-1}
      {...zone('inspector')}
    >
      <div className="inspector__head">
        <h2 className="inspector__title">{frameTexts.inspector}</h2>
      </div>
      {selection.length === 0 ? (
        <EmptyState title={frameTexts.nothingSelected} text={frameTexts.nothingSelectedHint} />
      ) : (
        <ReferenceMenu>
          <InspectorContent />
        </ReferenceMenu>
      )}
    </aside>
  );
}
