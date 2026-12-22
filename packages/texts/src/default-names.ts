// Names that end up in the project. The service invents none, so the user
// interface sends them along (04-code-aufbau.md, section 7).

/** What the application calls something until the user does (docs/design.md, section 17.2). */
export const defaultNameTexts = {
  /** The first graph view of a new project */
  firstGraph: 'Overview',
  /** The first view of a table, by the type it shows */
  firstTable: {
    element: 'All elements',
    function: 'All functions',
    interface: 'All interfaces',
    requirement: 'All requirements',
    note: 'All notes',
  },
  view: 'New view',
  interface: 'New interface',
} as const;

/** The phases of a new project, by identifier. Proper names, hence the capital letters. */
export const phaseTexts = {
  ideation: 'Ideation',
  concept: 'Concept',
  'preliminary-design': 'Preliminary Design',
  'detailed-design': 'Detailed Design',
  implementation: 'Implementation',
  integration: 'Integration',
  'verification-validation': 'Verification & Validation',
  release: 'Release',
  maintenance: 'Maintenance',
} as const;
