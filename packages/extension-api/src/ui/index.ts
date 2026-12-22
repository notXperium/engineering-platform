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
  /**
   * On the page with the table of a type: its objects can be made from anywhere.
   * "New ‹type›" then stands in the command palette, in the order of the pages;
   * it opens this page with the cursor in a new row.
   */
  readonly creates?: {
    /** The entry in the menu of the application that does the same: "object.new-note". */
    readonly action?: string;
  };
  /** Without it, the page opens with nothing on it. */
  readonly content?: ComponentType;
}

/** A section in the inspector, for objects of these types. */
export interface InspectorSection extends Contribution {
  /** Without them, for every type; the content then says itself where it does not belong. */
  readonly types?: readonly string[];
  readonly content: ComponentType<{ readonly object: ModelObject }>;
}

/** A command, as a module writes it for a gesture of the user interface. */
export interface CommandCall {
  readonly name: string;
  readonly input: JsonValue;
}

/**
 * How the links of a relation stand in the inspector, seen from one end. "out":
 * at the object where the link starts. Everything is optional: links that no
 * module says anything about come last and look like all others.
 */
export interface LinkLook {
  readonly relation: string;
  readonly direction: 'out' | 'in';
  /** Place among the other groups of links, small numbers first. */
  readonly order?: number;
  /** Types at which a missing link means something: the group is there without one. */
  readonly wantedBy?: readonly string[];
  /** Path of the field of the link that stands at the end of its row: "props.role". */
  readonly detail?: string;
  /**
   * For a relation that an object can have only once: puts it to another one
   * instead of adding a link. null takes it away from where it is.
   */
  readonly move?: (object: Id, other: Id | null) => CommandCall;
}

/** How the finding of a rule looks at its object, below the title (docs/design.md, section 13). */
export interface StateLook {
  /** The rule of the module: "architecture.interface-ends". */
  readonly rule: string;
  readonly tone: 'positive' | 'attention' | 'negative' | 'neutral';
  /** What the icon stands for, as in docs/design/muster/symbole.json. */
  readonly icon: string;
  /** From the collection of texts. */
  readonly word: string;
}

/** Words that are offered for a field with free text (docs/design.md, section 17.4). */
export interface Suggestions {
  /** Type of the object, or the relation whose link has the field. */
  readonly type: string;
  /** "props.label" */
  readonly path: string;
  /** From the collection of texts. */
  readonly values: readonly string[];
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
  readonly links?: readonly LinkLook[];
  readonly states?: readonly StateLook[];
  readonly suggestions?: readonly Suggestions[];
  readonly tables?: readonly TableDef[];
  readonly graphLayers?: readonly GraphLayerDef[];
  readonly actions?: readonly ActionDef[];
}
