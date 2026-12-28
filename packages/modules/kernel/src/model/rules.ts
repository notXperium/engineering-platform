// What reading a project reports, as rules that can be evaluated at any time.

import {
  damagedLineFindings,
  duplicateKeyFindings,
  faultyFieldFindings,
  rootReplacedFindings,
  unknownFieldFindings,
  type Finding,
  type GraphReader,
  type RuleDef,
} from '@platform/core/model';

/** One function of the core may give the findings of several rules. */
const rule = (id: string, find: (graph: GraphReader) => readonly Finding[]): RuleDef => ({
  id,
  evaluate: (graph) => find(graph).filter((finding) => finding.rule === id),
});

export const rules: readonly RuleDef[] = [
  rule('kernel.root-replaced', rootReplacedFindings),
  rule('kernel.damaged-line', damagedLineFindings),
  rule('kernel.unknown-file', damagedLineFindings),
  rule('kernel.faulty-field', faultyFieldFindings),
  rule('kernel.duplicate-key', duplicateKeyFindings),
  rule('kernel.unknown-field', unknownFieldFindings),
];
