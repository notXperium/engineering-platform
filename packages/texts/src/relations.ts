/**
 * How links read (docs/design.md, section 17.5): "forward" at the object where
 * the link starts, "backward" at the one where it ends.
 */
export const relationTexts = {
  contains: { forward: 'Contains', backward: 'Part of' },
  realizes: { forward: 'Realizes', backward: 'Realized by' },
  connects: { forward: 'Connects', backward: 'Interfaces' },
  'runs-on': { forward: 'Runs on', backward: 'Hosts' },
  satisfies: { forward: 'Satisfies', backward: 'Satisfied by' },
  'derives-from': { forward: 'Derived from', backward: 'Refined by' },
  'depends-on': { forward: 'Depends on', backward: 'Required by' },
  'relates-to': { forward: 'Relates to', backward: 'Relates to' },
  concerns: { forward: 'About', backward: 'Notes' },
  'has-file': { forward: 'Files', backward: 'Used by' },
} as const;
