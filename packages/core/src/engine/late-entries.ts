// What the service enters late, because a file has changed on the disk, is no
// step of its own. It is worked into the steps that can be undone and redone
// (02-befehle.md, section 6): otherwise it would count as a foreign change, and
// undo of "Add file" would be refused as soon as the file was saved once.

import {
  normalizeLink,
  normalizeObject,
  normalizeProject,
  type JsonValue,
  type Link,
  type ModelObject,
  type Project,
  type PropDef,
  type Schema,
} from '../model/index.ts';
import { isJsonObject, ownValue } from '../model/json.ts';
import { idOf, type Change, type ChangeSet } from './change-set.ts';
import { innerDef, linkDef, objectDef, projectDef } from './record-defs.ts';
import { isSameJson } from './same-json.ts';

/**
 * The steps as if the entry had been there from the start: where a step holds
 * the value that a field had until now, it holds the new one afterwards. So
 * whatever two states had in common, they still have in common. Steps that
 * know nothing of these fields stay the same objects.
 */
export function withEntry(
  steps: readonly ChangeSet[],
  entry: readonly Change[],
  schema: Schema,
): readonly ChangeSet[] {
  const entries = new Map(entry.map((change) => [idOf(change), change]));
  const worked = steps.map((step) => {
    const changes = step.changes.map((change) => {
      const late = entries.get(idOf(change));
      return late ? changeWith(change, late, schema) : change;
    });
    const isSame = changes.every((change, index) => change === step.changes[index]);
    return isSame ? step : Object.freeze({ ...step, changes: Object.freeze(changes) });
  });
  return worked.every((step, index) => step === steps[index]) ? steps : worked;
}

function changeWith(change: Change, late: Change, schema: Schema): Change {
  // A record that came or went is no field that got another value.
  if (!late.before || !late.after) return change;
  if (change.kind === 'project' && late.kind === 'project') {
    // Counters only rise, whatever a step holds (section 6).
    const [from, to] = [late.before, late.after].map((row) => ({ ...row, counters: {} }));
    const worked = (held: Project): Project => {
      const next = valueWith(held, from, to, projectDef);
      return next === held ? held : normalizeProject(next as unknown as Project);
    };
    return sidesWith(change, worked(change.before), worked(change.after));
  }
  if (change.kind === 'object' && late.kind === 'object') {
    const { before: from, after: to } = late;
    const worked = (held: ModelObject | null): ModelObject | null => {
      const next = held && valueWith(held, from, to, objectDef(schema, held.type));
      return next === held ? held : normalizeObject(schema, next as unknown as ModelObject);
    };
    return sidesWith(change, worked(change.before), worked(change.after));
  }
  if (change.kind === 'link' && late.kind === 'link') {
    const { before: from, after: to } = late;
    const worked = (held: Link | null): Link | null => {
      const next = held && valueWith(held, from, to, linkDef(schema, held.type));
      return next === held ? held : normalizeLink(schema, next as unknown as Link);
    };
    return sidesWith(change, worked(change.before), worked(change.after));
  }
  return change;
}

/** `before` and `after` hold records of the kind of the change. */
function sidesWith(change: Change, before: Change['before'], after: Change['after']): Change {
  if (before === change.before && after === change.after) return change;
  return Object.freeze({ ...change, before, after } as Change);
}

/** What a step holds in a field afterwards. What counts as one field: see applyChanges. */
function valueWith(
  held: JsonValue | undefined,
  from: JsonValue | undefined,
  to: JsonValue | undefined,
  def: PropDef | undefined,
): JsonValue | undefined {
  if (isSameJson(from, to)) return held;
  const hasKeys = def?.type === 'object' || def?.type === 'map';
  const values = [held, from, to].map((value) => value ?? {});
  if (!hasKeys || !values.every(isJsonObject)) return isSameJson(held, from) ? to : held;
  const keys = new Set(values.flatMap((value) => Object.keys(value)));
  const entries = [...keys].map((key) => {
    const [now, before, after] = values.map((value) => ownValue(value, key));
    return [key, valueWith(now, before, after, innerDef(def, key))] as const;
  });
  const isSame = entries.every(([key, value]) => value === ownValue(values[0] ?? {}, key));
  return isSame ? held : Object.fromEntries(entries);
}
