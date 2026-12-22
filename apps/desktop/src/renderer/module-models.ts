import type { ModuleModel } from '@platform/extension-api/model';
import { architectureModel } from '@platform/module-architecture/model';
import { kernelModel } from '@platform/module-kernel/model';
import { requirementsModel } from '@platform/module-requirements/model';

/** The entries "model" of all modules. "host" has the same list for the service. */
export const moduleModels: readonly ModuleModel[] = [
  kernelModel,
  architectureModel,
  requirementsModel,
];
