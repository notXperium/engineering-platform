/** How "@carbon/icons" describes a drawing. */
export interface IconDrawing {
  readonly attrs: { readonly viewBox: string };
  readonly content: readonly {
    readonly elem: string;
    readonly attrs: Readonly<Record<string, string>>;
  }[];
}
