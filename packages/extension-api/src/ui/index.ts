/**
 * What the user-interface side of a module contributes. Pages, inspector
 * sections, tables and graph layers follow with AP7 (03-module.md, section 3).
 */
export interface ModuleUi {
  /** Name of the module, for example "architecture". */
  readonly id: string;
}
