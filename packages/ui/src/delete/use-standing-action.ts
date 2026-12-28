import { useEffect, useLayoutEffect, useRef } from 'react';
import type { AppActionId } from '../actions/app-actions.ts';
import type { ActionHandler } from '../actions/registry.ts';
import { useApp } from '../state/context.ts';

/**
 * Like `useAction`, for an action that is always there: a view that registers
 * the same action goes first, whenever it does. `useAction` alone would come
 * to the front again each time the action is switched on or off.
 */
export function useStandingAction(
  id: AppActionId,
  { run, enabled = true }: Pick<ActionHandler, 'run' | 'enabled'>,
): void {
  const { actions } = useApp();
  const latest = useRef(run);
  useLayoutEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    const own: ActionHandler = {
      enabled,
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
  }, [actions, id, enabled]);
}
