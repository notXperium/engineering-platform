import type { Interfaces, StructureCommands } from '@platform/ui';

/** How the graph changes the structure: with the commands of this module (02-befehle.md, 7). */
export const graphCommands: StructureCommands = {
  create: ({ title, parent, position }) => ({
    name: 'element.create',
    input: {
      title,
      ...(parent !== undefined && { parent }),
      ...(position && { position: { ...position } }),
    },
  }),
  move: ({ id, parent, position }) => ({
    name: 'element.move',
    input: { id, parent, ...(position && { position: { ...position } }) },
  }),
  remove: ({ id, children }) => ({ name: 'element.delete', input: { id, children } }),
  connect: ({ from, to, title }) => ({ name: 'interface.connect', input: { from, to, title } }),
};

/** How an interface is stored (01-datenschema.md, 7.3 and 8.2). */
export const interfaces: Interfaces = { type: 'interface', ends: 'connects' };
