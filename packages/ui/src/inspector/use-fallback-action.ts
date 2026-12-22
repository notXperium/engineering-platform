import { useEffect, useLayoutEffect, useRef } from 'react';
import type { AppActionId } from '../actions/app-actions.ts';
import type { ActionHandler } from '../actions/registry.ts';
import { useApp } from '../state/context.ts';

/**
 * Like `useAction`, but every view that registers the same action goes first,
 * whenever it does: "Link to" in the graph opens at the box, not in here.
 */
export function useFallbackAction(id: AppActionId, run: () => void): void {
  const { actions } = useApp();
  const latest = useRef(run);
  useLayoutEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    const own: ActionHandler = {
      run: () => {
        latest.current();
      },
    };
    const remove = actions.register(id, own);
    actions.store.setState(({ handlers }) => {
      const others = (handlers.get(id) ?? []).filter((handler) => handler !== own);
      return { handlers: new Map(handlers).set(id, [own, ...others]) };
    });
    return remove;
  }, [actions, id]);
}
