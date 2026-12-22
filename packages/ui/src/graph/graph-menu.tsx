import type { ReactNode } from 'react';
import { ObjectMenu } from '../context-menu/object-menu.tsx';
import { useObjectMenu } from '../context-menu/own-entries.ts';
import { useApp } from '../state/context.ts';
import { actionItem } from '../window/app-menu-items.ts';
import { useEditor } from './editor-context.ts';

/** The context menu of a box or a line, with what only the graph can do below it. */
export function GraphMenu({ children }: { readonly children: ReactNode }) {
  const app = useApp();
  const editor = useEditor();
  useObjectMenu(() => [
    { ...actionItem(app, 'graph.collapse'), icon: 'collapse' },
    { ...actionItem(app, 'graph.expand'), icon: 'expand' },
  ]);
  return (
    <ObjectMenu
      isObject={(target) => {
        const { boxes } = editor.store.getState().structure;
        const box = target.closest<HTMLElement>('.react-flow__node')?.dataset['id'];
        if (box !== undefined) return boxes.get(box)?.object !== undefined;
        return target.closest('.react-flow__edge, [data-line]') !== null;
      }}
    >
      {children}
    </ObjectMenu>
  );
}
