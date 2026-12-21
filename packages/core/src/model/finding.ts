import type { Id } from './identifiers.ts';

/** Points to a text in the text collection. The core never holds sentences. */
export interface TextRef {
  readonly key: string;
  readonly params?: Readonly<Record<string, string | number>>;
}

/** Something the user should look at (03-module.md, section 2). It never blocks anything. */
export interface Finding {
  readonly rule: string;
  readonly severity: 'info' | 'warning' | 'problem';
  readonly objects: readonly Id[];
  /** For a finding about a file: its name and, if it is about one line, the number of that line. */
  readonly source?: { readonly file: string; readonly line?: number };
  readonly message: TextRef;
}
