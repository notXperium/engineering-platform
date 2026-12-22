import type { GraphLayerDef } from '@platform/extension-api/ui';
import type { App } from '../state/app.ts';
import type { Session } from '../state/session.ts';
import { visibleContributions } from '../state/visibility.ts';
import type { Layer } from './structure.ts';

function definitions(app: App, session: Session): readonly GraphLayerDef[] {
  const { isModuleVisible } = session.store.getState().visible;
  return visibleContributions(app.moduleUis, isModuleVisible, (ui) => ui.graphLayers);
}

/** The first layer lies to the left of the device, the next one to its right (docs/design.md, 9.9). */
export function graphLayers(app: App, session: Session): readonly Layer[] {
  return definitions(app, session).map(({ id, types, relations }, index) => ({
    id,
    types,
    relations,
    side: index % 2 === 0 ? 'left' : 'right',
  }));
}

export function layerTitleKey(app: App, session: Session, id: string): string {
  return definitions(app, session).find((layer) => layer.id === id)?.title.key ?? id;
}
