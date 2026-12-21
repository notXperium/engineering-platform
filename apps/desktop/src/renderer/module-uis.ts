import type { ModuleUi } from '@platform/extension-api/ui';

/**
 * The user-interface sides of all modules, in the order they are registered.
 * This list is the only place that knows which modules exist in the window:
 * a module adds its entry "ui" here and nowhere else.
 */
export const moduleUis: readonly ModuleUi[] = [];
