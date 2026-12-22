// The actions that belong to the window itself. Everything else is registered
// by the part that carries it out.

import { refText } from '../messages/message-text.ts';
import {
  useAction,
  useApp,
  useAppState,
  useFrame,
  useSession,
  useSessionState,
} from '../state/context.ts';
import { areas, type Area } from '../state/app.ts';
import { leave } from '../state/session.ts';
import { interfaceSizes, themes } from '../state/shell.ts';
import { textStep } from './text-field-undo.ts';
import { useTabs } from './use-tabs.ts';
import type { Zones } from './zones.ts';

/** Work with and without a project. */
export function WindowActions({ zones }: { readonly zones: Zones }) {
  const app = useApp();
  useAction('window.full-screen', {
    run: () => {
      app.shell.run('fullScreen');
    },
  });
  useAction('pane.next', {
    run: () => {
      zones.step(1);
    },
  });
  useAction('pane.previous', {
    run: () => {
      zones.step(-1);
    },
  });
  return (
    <>
      {themes.map((theme) => (
        <ThemeAction key={theme} theme={theme} />
      ))}
      {interfaceSizes.map((size) => (
        <SizeAction key={size} size={size} />
      ))}
    </>
  );
}

function ThemeAction({ theme }: { readonly theme: (typeof themes)[number] }) {
  const app = useApp();
  const checked = useAppState(({ appearance }) => appearance.theme === theme);
  useAction(`theme.${theme}`, {
    checked,
    run: () => {
      app.setAppearance({ theme });
    },
  });
  return null;
}

function SizeAction({ size }: { readonly size: (typeof interfaceSizes)[number] }) {
  const app = useApp();
  const checked = useAppState(({ appearance }) => appearance.interfaceSize === size);
  useAction(`interface-size.${size}`, {
    checked,
    run: () => {
      app.setAppearance({ interfaceSize: size });
    },
  });
  return null;
}

/** Need an open project. */
export function ProjectActions() {
  const app = useApp();
  const session = useSession();
  const undo = useSessionState((state) => state.undo);
  const redo = useSessionState((state) => state.redo);
  const { tabs, active } = useTabs();

  useAction('edit.undo', {
    enabled: undo.can,
    ...(undo.label && { detail: refText(undo.label) }),
    run: () => {
      if (!textStep('undo')) leave(session.undo());
    },
  });
  useAction('edit.redo', {
    enabled: redo.can,
    ...(redo.label && { detail: refText(redo.label) }),
    run: () => {
      if (!textStep('redo')) leave(session.redo());
    },
  });
  useAction('tab.close', {
    enabled: active !== undefined,
    run: () => {
      if (active) session.frame.closePage(active.id);
    },
  });
  const step = (by: 1 | -1) => () => {
    const place = tabs.findIndex((page) => page === active);
    const next = tabs[(place + by + tabs.length) % tabs.length];
    if (next) app.openPage(next.id);
  };
  useAction('tab.next', { enabled: tabs.length > 1, run: step(1) });
  useAction('tab.previous', { enabled: tabs.length > 1, run: step(-1) });

  return (
    <>
      <PanelAction panel="navigation" />
      <PanelAction panel="inspector" />
      <PanelAction panel="review" />
      {areas.map((area) => (
        <AreaAction key={area} area={area} />
      ))}
    </>
  );
}

function PanelAction({ panel }: { readonly panel: 'navigation' | 'inspector' | 'review' }) {
  const session = useSession();
  const checked = useFrame((frame) => frame[panel]);
  useAction(`view.${panel}`, {
    checked,
    run: () => {
      session.frame.toggle(panel);
    },
  });
  return null;
}

function AreaAction({ area }: { readonly area: Area }) {
  const app = useApp();
  // An area has nothing to open while all modules with views in it are hidden.
  const enabled = useSessionState(() => area === 'projects' || app.viewsOf(area).length > 0);
  useAction(`go.${area}`, {
    enabled,
    run: () => {
      app.openArea(area);
    },
  });
  return null;
}
