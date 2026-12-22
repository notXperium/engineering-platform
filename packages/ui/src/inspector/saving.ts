import type { Id, JsonObject, JsonValue, Link, ModelObject } from '@platform/core/model';
import { patchOf, type Field } from '../fields/field.ts';
import type { Outcome, Session } from '../state/session.ts';
import type { Saved } from './use-editing.ts';

function savedFrom(outcome: Outcome, field: Field): Saved {
  if (outcome.ok) return { ok: true };
  const sentence = outcome.atFields[field.path];
  return { ok: false, ...(sentence !== undefined && { sentence }) };
}

/** Each change of a field is one command, and with that one step to undo. */
export const saveObject =
  (session: Session, object: ModelObject, field: Field) =>
  async (value: JsonValue | null): Promise<Saved> => {
    // What it is now, not what it was when the field was opened.
    const now = session.store.getState().graph.object(object.id) ?? object;
    const input = { id: now.id, patch: patchOf(now, field.path, value) };
    return savedFrom(await session.execute('object.update', input, [field.path]), field);
  };

export const saveLink =
  (session: Session, link: Link, field: Field) =>
  async (value: JsonValue | null): Promise<Saved> => {
    const now = session.store.getState().graph.link(link.id) ?? link;
    const input = { id: now.id, patch: patchOf(now, field.path, value) };
    return savedFrom(await session.execute('link.update', input, [field.path]), field);
  };

/** The same value for several objects, as one step (docs/design.md, 11.6). */
export const saveObjects =
  (session: Session, ids: readonly Id[], type: string, field: Field) =>
  async (value: JsonValue | null): Promise<Saved> => {
    const { graph } = session.store.getState();
    const commands = ids
      .map((id) => graph.object(id))
      .filter((object) => object !== undefined)
      .map((object): JsonObject => ({
        name: 'object.update',
        input: { id: object.id, patch: patchOf(object, field.path, value) },
      }));
    const label = { key: 'command.object.update', params: { type, count: ids.length } };
    return savedFrom(await session.execute('batch', { commands, label }, [field.path]), field);
  };
