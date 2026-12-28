import type { ModuleUi } from '@platform/extension-api/ui';
import { architectureUi } from '@platform/module-architecture/ui';
import { kernelUi } from '@platform/module-kernel/ui';
import { requirementsUi } from '@platform/module-requirements/ui';

/**
 * The user-interface sides of all modules, in the order they are registered.
 * With module-models.ts this is the only place that knows which modules exist
 * in the window: a module adds its entry "ui" here and nowhere else.
 */
export const moduleUis: readonly ModuleUi[] = [architectureUi, requirementsUi, kernelUi];
