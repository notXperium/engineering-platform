import type { Id } from '@platform/core/model';
import { createContext, useContext } from 'react';

/** Shows another object in the inspector. "inspector-content.tsx" says how. */
export const GoToContext = createContext<(id: Id) => void>(() => undefined);

export const useGoTo = (): ((id: Id) => void) => useContext(GoToContext);
