import { history, historyKeymap, redo, standardKeymap, undo } from '@codemirror/commands';
import { commonmarkLanguage } from '@codemirror/lang-markdown';
import { syntaxTree } from '@codemirror/language';
import { Compartment, EditorState, type Extension } from '@codemirror/state';
import {
  Decoration,
  EditorView,
  keymap,
  ViewPlugin,
  type DecorationSet,
  type ViewUpdate,
} from '@codemirror/view';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useAction } from '../state/context.ts';

export interface MarkdownEditorProps {
  /** Read aloud. */
  readonly label: string;
  readonly value: string;
  readonly onEdit: (value: string) => void;
  /** Main key and Enter. Leaving the field is up to whoever holds it. */
  readonly onCommit: () => void;
  /** Escape. */
  readonly onCancel: () => void;
  /** Identifier of the sentence that says why the text was refused. */
  readonly errorId?: string | undefined;
  readonly readOnly?: boolean;
}

/**
 * Several lines of Markdown (docs/design.md, 4.3 and 11.4). The only place that
 * knows how they are edited. The signs of the markup stay, in a weaker color.
 * It takes the focus when it appears, with the cursor at the end.
 */
export function MarkdownEditor(props: MarkdownEditorProps) {
  const { label, value, errorId, readOnly = false } = props;
  const frame = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<EditorView>();
  const [hasFocus, setHasFocus] = useState(false);
  /** The text that was handed over last. */
  const told = useRef<string>(undefined);
  const latest = useRef(props);
  useLayoutEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    const { current } = frame;
    if (!current) return undefined;
    const text = latest.current.value;
    const made = withoutStyleBlock(
      () =>
        new EditorView({
          parent: current,
          state: EditorState.create({
            doc: text,
            selection: { anchor: text.length },
            extensions: [
              keymap.of([
                { key: 'Mod-Enter', run: () => taken(latest.current.onCommit) },
                // The keys of both systems count (docs/design.md, 14.4).
                { key: 'Ctrl-Enter', run: () => taken(latest.current.onCommit) },
                { key: 'Meta-Enter', run: () => taken(latest.current.onCommit) },
                { key: 'Escape', run: () => taken(latest.current.onCancel) },
                ...historyKeymap,
                ...standardKeymap,
              ]),
              history(),
              commonmarkLanguage,
              markup,
              EditorView.lineWrapping,
              settings.of([]),
              EditorView.updateListener.of((update) => {
                if (update.docChanged) {
                  told.current = update.state.doc.toString();
                  latest.current.onEdit(told.current);
                }
                if (update.focusChanged) setHasFocus(update.view.hasFocus);
              }),
            ],
          }),
        }),
    );
    setView(made);
    made.focus();
    return () => {
      made.destroy();
    };
  }, []);

  useEffect(() => {
    view?.dispatch({ effects: settings.reconfigure(settingsFor(label, errorId, readOnly)) });
  }, [view, label, errorId, readOnly]);

  // Given from outside, not typed: what was typed comes back as it was told.
  useEffect(() => {
    if (!view || told.current === value || view.state.doc.toString() === value) return;
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } });
  }, [view, value]);

  // The entries of the menu mean the text while the cursor is in it (14.3, rule 4).
  // The browser knows nothing about the steps of the editor.
  const stepOf = (step: typeof undo) => (view && hasFocus ? { run: () => step(view) } : undefined);
  useAction('edit.undo', stepOf(undo));
  useAction('edit.redo', stepOf(redo));

  return <div ref={frame} className="field-input field-input--markdown" />;
}

/** What can change while the editor is there. */
const settings = new Compartment();

function settingsFor(label: string, errorId: string | undefined, readOnly: boolean): Extension {
  return [
    EditorState.readOnly.of(readOnly),
    EditorView.contentAttributes.of({
      'aria-label': label,
      'aria-invalid': String(errorId !== undefined),
      ...(errorId !== undefined && { 'aria-describedby': errorId }),
    }),
  ];
}

/** For a key that is taken. */
function taken(listener: () => void): true {
  listener();
  return true;
}

/**
 * CodeMirror brings its basic styles along. Into a page with a head it writes
 * them as a style block, which the content policy forbids; everywhere else, as
 * in a shadow root, it hands them to the browser as a style sheet object, which
 * the policy allows. It decides once for each page, when the first editor is
 * made. So for that moment the page has no head for it.
 */
function withoutStyleBlock<Result>(make: () => Result): Result {
  if (!('adoptedStyleSheets' in document)) return make();
  Object.defineProperty(document, 'head', { configurable: true, value: null });
  try {
    return make();
  } finally {
    // What the page itself says comes back.
    Reflect.deleteProperty(document, 'head');
  }
}

/** Reads a text as the editor does, for whoever shows it. */
export const parseMarkdown = (text: string) => commonmarkLanguage.parser.parse(text);

// ------------------------------------------------------------------ the markup

const mark = Decoration.mark({ class: 'editor__mark' });
const heading = Decoration.mark({ class: 'editor__heading' });
const code = Decoration.mark({ class: 'editor__code' });

/** By the names that the parser gives to the parts of a text. */
const looks: Readonly<Record<string, Decoration>> = {
  HeaderMark: mark,
  EmphasisMark: mark,
  CodeMark: mark,
  LinkMark: mark,
  QuoteMark: mark,
  ListMark: mark,
  HorizontalRule: mark,
  ATXHeading1: heading,
  ATXHeading2: heading,
  ATXHeading3: heading,
  ATXHeading4: heading,
  ATXHeading5: heading,
  ATXHeading6: heading,
  SetextHeading1: heading,
  SetextHeading2: heading,
  StrongEmphasis: Decoration.mark({ class: 'editor__strong' }),
  Emphasis: Decoration.mark({ class: 'editor__emphasis' }),
  InlineCode: code,
  FencedCode: code,
  CodeBlock: code,
  URL: Decoration.mark({ class: 'editor__link' }),
};

function looksOf(view: EditorView): DecorationSet {
  const found = view.visibleRanges.flatMap(({ from, to }) => {
    const parts: ReturnType<Decoration['range']>[] = [];
    syntaxTree(view.state).iterate({
      from,
      to,
      enter: (part) => {
        const look = Object.hasOwn(looks, part.name) ? looks[part.name] : undefined;
        if (look && part.from < part.to) parts.push(look.range(part.from, part.to));
      },
    });
    return parts;
  });
  return Decoration.set(found, true);
}

const markup = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = looksOf(view);
    }

    update({ docChanged, viewportChanged, startState, state, view }: ViewUpdate) {
      // A long text is read in steps.
      const isRead = syntaxTree(startState) !== syntaxTree(state);
      if (docChanged || viewportChanged || isRead) this.decorations = looksOf(view);
    }
  },
  { decorations: ({ decorations }) => decorations },
);
