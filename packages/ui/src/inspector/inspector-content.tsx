import type { Id } from '@platform/core/model';
import { useCallback, useRef } from 'react';
import { useApp, useGraph, useSelection, useSession } from '../state/context.ts';
import { GoToContext } from './go-to.ts';
import { LinkInspector } from './link-inspector.tsx';
import { ManyInspector } from './many-inspector.tsx';
import { ObjectInspector } from './object-inspector.tsx';

/** What the right panel shows while something is selected (`useSelection`). */
export function InspectorContent() {
  const { show, zones } = useApp();
  const session = useSession();
  const selection = useSelection();
  const graph = useGraph();
  /** The object that the last click went to. */
  const target = useRef<Id>(undefined);

  const comeBack = useCallback(() => {
    window.setTimeout(() => {
      zones.focus('inspector');
    });
  }, [zones]);
  const goTo = useCallback(
    (id: Id) => {
      target.current = id;
      session.select([id]);
      // What had the focus is gone with the object before.
      comeBack();
    },
    [session, comeBack],
  );

  const [id = '', ...others] = selection;
  const object = graph.object(id);
  const link = graph.link(id);
  const content =
    others.length > 0 ? (
      <ManyInspector key={selection.join()} ids={selection} />
    ) : object ? (
      // Everything begins anew with another object. A field that is being edited
      // hands over what was typed when it goes away (docs/design.md, 11.3).
      <ObjectInspector key={id} object={object} />
    ) : link ? (
      <LinkInspector key={id} link={link} />
    ) : null;
  return (
    <GoToContext value={goTo}>
      <div
        className="insp"
        data-zone-start=""
        onClickCapture={(event) => {
          const last = target.current;
          target.current = undefined;
          if (last === undefined || event.detail < 2) return;
          // The first click of a double click has put another object below the
          // pointer. The second one means "Open" (8.8), not what lies there now.
          event.preventDefault();
          event.stopPropagation();
          show([last]);
          // A view that opens takes the focus, but "Open" leads in here (14.2, rule 7).
          comeBack();
        }}
      >
        {content}
      </div>
    </GoToContext>
  );
}
