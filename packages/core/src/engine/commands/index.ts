import type { CommandDef } from '../command.ts';
import { createLinkCommand, deleteLinkCommand, updateLink } from './link-commands.ts';
import { createObjectCommand, deleteObjectCommand, updateObject } from './object-commands.ts';
import { setModules, updateProject } from './project-commands.ts';
import { setNodes } from './view-commands.ts';

/**
 * The commands that work for every type (02-befehle.md, section 7). The module
 * "kernel" registers them. "batch" is not among them: it is part of the engine.
 */
export const kernelCommands: readonly CommandDef[] = [
  updateProject,
  setModules,
  createObjectCommand,
  updateObject,
  deleteObjectCommand,
  createLinkCommand,
  updateLink,
  deleteLinkCommand,
  setNodes,
];
