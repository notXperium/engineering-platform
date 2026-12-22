// Contract for the entry "ui" of a module (03-module.md, section 3): what it
// adds to the window. Everything is a description; the package "ui" decides how
// it looks. A module changes the model only by sending commands.

import type { Id, JsonValue, ModelObject, TextRef } from '@platform/core/model';
import type { ComponentType } from 'react';

/** What all contributions have in common. */
export interface Contribution {
  /** "requirements.table" */
  readonly id: string;
  readonly title: TextRef;
  /** Shown only while these modules are visible, besides the own one. */
  readonly when?: { readonly modules?: readonly string[] };
  /** Place among its neighbors, small numbers first. Without it, after them. */
  readonly order?: number;
}

/** The areas of the navigation that hold views (docs/design.md, section 17.2). */
export type NavArea = 'system' | 'engineering' | 'history';

/** A row in the navigation, below its area. */
export interface NavEntry extends Contribution {
  readonly area: NavArea;
  /** The page that it opens. */
  readonly page: string;
}

/** The content of a tab. Whatever it needs, it takes from the hooks of "ui". */
export interface PageDef extends Contribution {
  /** What the icon stands for, as in docs/design/muster/symbole.json: "view-table". */
  readonly icon: string;
  /** Types of the objects that can be seen on it. */
  readonly shows?: readonly string[];
  /** The type whose table this is. "Open" goes there when nothing else shows the object. */
  readonly tableOf?: string;
  /** Without it, the page opens with nothing on it. */
  readonly content?: ComponentType;
}

/** A section in the inspector, for objects of these types. */
export interface InspectorSection extends Contribution {
  readonly types: readonly string[];
  readonly content: ComponentType<{ readonly object: ModelObject }>;
}

/** The columns that a table of this type starts with. */
export interface TableDef extends Contribution {
  readonly type: string;
  /** Paths of fields: "title", "props.quantity". */
  readonly columns: readonly string[];
}

/** A layer of the system graph that can be switched on. */
export interface GraphLayerDef extends Contribution {
  /** Types of the objects that the layer adds. */
  readonly types: readonly string[];
  /** Types of the links that it draws. */
  readonly relations: readonly string[];
}

/** An action for the command palette and the context menu. */
export interface ActionDef extends Contribution {
  /** Types of the objects it works on; without them, it needs no object. */
  readonly types?: readonly string[];
  readonly icon?: string;
  run(context: ActionContext): void;
}

export interface ActionContext {
  /** Objects that are selected or were clicked. */
  readonly objects: readonly Id[];
  /** Sends a command. What is refused, the window tells the user. */
  execute(name: string, input: JsonValue): void;
}

export interface ModuleUi {
  /** Name of the module, for example "architecture". */
  readonly id: string;
  readonly navigation?: readonly NavEntry[];
  readonly pages?: readonly PageDef[];
  readonly inspector?: readonly InspectorSection[];
  readonly tables?: readonly TableDef[];
  readonly graphLayers?: readonly GraphLayerDef[];
  readonly actions?: readonly ActionDef[];
}
