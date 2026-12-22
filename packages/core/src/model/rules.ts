// Rules find what the user should look at (03-module.md, section 2). They only
// read, and they never refuse anything.

import type { Finding } from './finding.ts';
import type { GraphReader } from './graph.ts';

/** Modules register their rules in this form. */
export interface RuleDef {
  /** "architecture.interface-ends" */
  readonly id: string;
  evaluate(graph: GraphReader): readonly Finding[];
}

const severityOrder = { problem: 0, warning: 1, info: 2 } as const;

/** All findings of all rules, the most serious first, otherwise in the order of the rules. */
export function evaluateRules(graph: GraphReader, rules: readonly RuleDef[]): readonly Finding[] {
  return rules
    .flatMap((rule) => rule.evaluate(graph))
    .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
}
