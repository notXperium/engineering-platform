// The changes of one command, or of all commands of a batch. Nobody else sees
// them until the engine has checked and accepted the result.

import {
  nextKey,
  raiseCounter,
  type Graph,
  type Id,
  type JsonValue,
  type Link,
  type ModelObject,
  type Project,
  type PropDef,
} from '../model/index.ts';
import type { Clock, IdSource } from '../ports/index.ts';
import type { KnownModule, LinkPatch, ObjectPatch, ProjectPatch, Transaction } from './command.ts';
import { mergePatch } from './merge-patch.ts';
import { Placeholders } from './placeholders.ts';
import { linkDef, objectDef } from './record-defs.ts';

/** Where the engine gets time and identifiers from. */
export interface EnginePorts {
  readonly clock: Clock;
  readonly ids: IdSource;
}

/** What a transaction needs from outside. */
export interface Surroundings extends EnginePorts {
  readonly modules: readonly KnownModule[];
}

export class GraphTransaction implements Transaction {
  /** Only a batch has placeholders. Elsewhere "$new:a" is no identifier, just a wrong one. */
  readonly placeholders: Placeholders | undefined;
  /** Identifiers from the source: nothing in the project can know them yet. */
  readonly issuedIds = new Set<Id>();
  /** Every record that was written, also if it ended up as it was. */
  readonly writtenObjects = new Set<Id>();
  readonly writtenLinks = new Set<Id>();
  readonly #ports: Surroundings;
  #time: string | undefined;
  #graph: Graph;
  // Written, but not yet worked into #graph: many writes in a row become one
  // new graph. null means deleted.
  #objects = new Map<Id, ModelObject | null>();
  #links = new Map<Id, Link | null>();

  constructor(graph: Graph, ports: Surroundings, isBatch: boolean) {
    this.#graph = graph;
    this.#ports = ports;
    this.placeholders = isBatch ? new Placeholders(() => this.newId()) : undefined;
  }

  get modules(): readonly KnownModule[] {
    return this.#ports.modules;
  }

  get graph(): Graph {
    if (this.#objects.size > 0 || this.#links.size > 0) {
      const objects = [...this.#objects];
      const links = [...this.#links];
      this.#graph = this.#graph.with({
        putObjects: objects.flatMap(([, object]) => object ?? []),
        deleteObjects: objects.flatMap(([id, object]) => (object ? [] : id)),
        putLinks: links.flatMap(([, link]) => link ?? []),
        deleteLinks: links.flatMap(([id, link]) => (link ? [] : id)),
      });
      this.#objects = new Map();
      this.#links = new Map();
    }
    return this.#graph;
  }

  putObject(object: ModelObject): void {
    const def = objectDef(this.#graph.schema, object.type);
    this.#writeObject(object.id, this.#resolved(object, def));
  }

  patchObject(id: Id, patch: ObjectPatch): void {
    const object = this.#objects.has(id) ? this.#objects.get(id) : this.#graph.object(id);
    if (!object) return;
    const resolved = this.#resolved({ ...patch }, objectDef(this.#graph.schema, object.type));
    this.#writeObject(id, mergePatch(object, resolved) as unknown as ModelObject);
  }

  deleteObject(id: Id): void {
    this.#writeObject(id, null);
  }

  putLink(link: Link): void {
    const def = linkDef(this.#graph.schema, link.type);
    this.#writeLink(link.id, this.#resolved(link, def));
  }

  patchLink(id: Id, patch: LinkPatch): void {
    const link = this.#links.has(id) ? this.#links.get(id) : this.#graph.link(id);
    if (!link) return;
    const resolved = this.#resolved({ ...patch }, linkDef(this.#graph.schema, link.type));
    this.#writeLink(id, mergePatch(link, resolved) as unknown as Link);
  }

  deleteLink(id: Id): void {
    this.#writeLink(id, null);
  }

  patchProject(patch: ProjectPatch): void {
    this.#writeProject(mergePatch(this.#graph.project, { ...patch }) as unknown as Project);
  }

  newId(): Id {
    const id = this.#ports.ids.next();
    this.issuedIds.add(id);
    return id;
  }

  nextKey(prefix: string): string {
    const { key, number } = nextKey(this.graph, prefix);
    this.#writeProject(raiseCounter(this.#graph.project, prefix, number));
    return key;
  }

  now(): string {
    this.#time ??= this.#ports.clock.now();
    return this.#time;
  }

  #writeObject(id: Id, object: ModelObject | null): void {
    this.writtenObjects.add(id);
    this.#objects.set(id, object);
  }

  #writeLink(id: Id, link: Link | null): void {
    this.writtenLinks.add(id);
    this.#links.set(id, link);
  }

  #writeProject(project: Project): void {
    this.#graph = this.#graph.with({ project });
  }

  /** With placeholders replaced in the fields in which the schema expects an identifier. */
  #resolved<R extends Readonly<Record<string, JsonValue | undefined>>>(record: R, def: PropDef): R {
    return this.placeholders ? (this.placeholders.resolve(record, def) as R) : record;
  }
}
