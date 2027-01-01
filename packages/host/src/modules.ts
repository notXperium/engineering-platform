// The modules that this application brings along. Modules never import each
// other; this is the only place in the service that knows them all.

import type { ModuleEngine } from '@platform/extension-api/engine';
import type { ModuleModel } from '@platform/extension-api/model';
import { architectureEngine } from '@platform/module-architecture/engine';
import { architectureModel } from '@platform/module-architecture/model';
import { kernelEngine } from '@platform/module-kernel/engine';
import { kernelModel } from '@platform/module-kernel/model';
import { requirementsEngine } from '@platform/module-requirements/engine';
import { requirementsModel } from '@platform/module-requirements/model';
import { resourcesEngine } from '@platform/module-resources/engine';
import { resourcesModel } from '@platform/module-resources/model';

export const moduleModels: readonly ModuleModel[] = [
  kernelModel,
  architectureModel,
  requirementsModel,
  resourcesModel,
];

export const moduleEngines: readonly ModuleEngine[] = [
  kernelEngine,
  architectureEngine,
  requirementsEngine,
  resourcesEngine,
];
