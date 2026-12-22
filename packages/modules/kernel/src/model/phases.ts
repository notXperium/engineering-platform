/**
 * The phases a new project starts with, in their order (01-datenschema.md,
 * section 9.1). Their names are texts; whoever creates a project sends both.
 */
export const defaultPhaseIds = [
  'ideation',
  'concept',
  'preliminary-design',
  'detailed-design',
  'implementation',
  'integration',
  'verification-validation',
  'release',
  'maintenance',
] as const;
