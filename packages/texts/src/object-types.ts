/** Names of the types of objects (docs/design.md, section 17.3). */
export const typeTexts = {
  project: { one: 'Project', other: 'Projects' },
  element: { one: 'Element', other: 'Elements' },
  function: { one: 'Function', other: 'Functions' },
  interface: { one: 'Interface', other: 'Interfaces' },
  requirement: { one: 'Requirement', other: 'Requirements' },
  note: { one: 'Note', other: 'Notes' },
  view: { one: 'View', other: 'Views' },
  variant: { one: 'Variant', other: 'Variants' },
  artifact: { one: 'File', other: 'Files' },
  /** For objects of different types. */
  object: { one: 'Object', other: 'Objects' },
} as const;

interface Forms {
  readonly one: string;
  readonly other: string;
}

function formsOf(type: string | number | undefined): Forms {
  const known: Readonly<Record<string, Forms>> = typeTexts;
  return (Object.hasOwn(known, type ?? '') ? known[type ?? ''] : undefined) ?? typeTexts.object;
}

/** "element", as it stands inside a text. */
export function typeInText(type: string | number | undefined): string {
  return formsOf(type).one.toLowerCase();
}

/** "1 element", "3 elements". */
export function countOf(type: string | number | undefined, count: string | number): string {
  const { one, other } = formsOf(type);
  return `${String(count)} ${(Number(count) === 1 ? one : other).toLowerCase()}`;
}
