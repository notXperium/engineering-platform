// Commands of the module "kernel": those that work for every type, and "note.create".
// Runs in the service only, never in the user interface.

import { kernelCommands } from '@platform/core/engine';
import type { ModuleEngine } from '@platform/extension-api/engine';
import { createNote } from './note-commands.ts';

export const kernelEngine: ModuleEngine = {
  id: 'kernel',
  commands: [...kernelCommands, createNote],
};
