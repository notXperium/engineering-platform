import { commonmarkLanguage } from '@codemirror/lang-markdown';
import { Fragment, useMemo, type ReactNode } from 'react';

type Tree = ReturnType<typeof commonmarkLanguage.parser.parse>;
type Part = Tree['topNode'];

/**
 * Markdown as it is read (docs/design.md, 4.3, rule 8). The same parser reads it
 * as in the editor. Images and tables come with a later stage (section 20): of
 * an image its text is shown, a table stays as it was typed. HTML is never
 * carried out, only shown.
 */
export function MarkdownText({ text }: { readonly text: string }) {
  const content = useMemo(() => {
    const { topNode } = commonmarkLanguage.parser.parse(text);
    return blocksOf(topNode, text);
  }, [text]);
  return <div className="markdown">{content}</div>;
}

function partsOf(part: Part): readonly Part[] {
  const parts: Part[] = [];
  for (let next = part.firstChild; next; next = next.nextSibling) parts.push(next);
  return parts;
}

// ------------------------------------------------------------------- blocks

const blocksOf = (part: Part, text: string): ReactNode =>
  partsOf(part).map((one) => <Fragment key={one.from}>{blockOf(one, text)}</Fragment>);

function blockOf(part: Part, text: string): ReactNode {
  const { name } = part;
  switch (name) {
    case 'Paragraph':
      return <p>{inlineOf(part, text)}</p>;
    case 'ATXHeading1':
    case 'SetextHeading1':
      return <h1>{inlineOf(part, text)}</h1>;
    case 'ATXHeading2':
    case 'SetextHeading2':
      return <h2>{inlineOf(part, text)}</h2>;
    case 'ATXHeading3':
    case 'ATXHeading4':
    case 'ATXHeading5':
    case 'ATXHeading6':
      return <h3>{inlineOf(part, text)}</h3>;
    case 'BulletList':
      return <ul>{blocksOf(part, text)}</ul>;
    case 'OrderedList': {
      const first = Number.parseInt(text.slice(part.from, part.to), 10);
      return <ol start={Number.isNaN(first) ? 1 : first}>{blocksOf(part, text)}</ol>;
    }
    case 'ListItem':
      return <li>{blocksOf(part, text)}</li>;
    case 'Blockquote':
      return <blockquote>{blocksOf(part, text)}</blockquote>;
    case 'FencedCode':
    case 'CodeBlock': {
      const lines = partsOf(part).filter((one) => one.name === 'CodeText');
      return (
        <pre>
          <code>{lines.map(({ from, to }) => text.slice(from, to)).join('')}</code>
        </pre>
      );
    }
    case 'HorizontalRule':
      return <hr />;
    case 'LinkReference':
    case 'QuoteMark':
    case 'ListMark':
      return null;
    default:
      // HTML and whatever a later version of the parser knows
      return <p>{text.slice(part.from, part.to)}</p>;
  }
}

// ------------------------------------------------------------ inside of a line

/** The text between the signs, and what the signs make of it. */
function inlineOf(part: Part, text: string, from = part.from, to = part.to): ReactNode {
  const pieces: ReactNode[] = [];
  let place = from;
  const plain = (until: number) => {
    // The end of a line is only a space; how it is broken decides the panel.
    if (until > place) pieces.push(text.slice(place, until).replaceAll(/\s*\n\s*/g, ' '));
  };
  for (const one of partsOf(part)) {
    if (one.from < from || one.to > to) continue;
    // The spaces next to these signs belong to them.
    const isHeader = one.name === 'HeaderMark';
    plain(isHeader ? place + text.slice(place, one.from).trimEnd().length : one.from);
    pieces.push(<Fragment key={one.from}>{spanOf(one, text)}</Fragment>);
    place = one.to;
    if (isHeader || one.name === 'QuoteMark')
      place += /^\s*/.exec(text.slice(place, to))?.[0].length ?? 0;
  }
  plain(to);
  return pieces;
}

function spanOf(part: Part, text: string): ReactNode {
  const raw = text.slice(part.from, part.to);
  switch (part.name) {
    case 'Emphasis':
      return <em>{inlineOf(part, text)}</em>;
    case 'StrongEmphasis':
      return <strong>{inlineOf(part, text)}</strong>;
    case 'InlineCode':
      return <code>{inlineOf(part, text)}</code>;
    case 'Link':
    case 'Image':
      return linkOf(part, text);
    case 'Autolink':
      return <Outside address={raw.slice(1, -1)}>{raw.slice(1, -1)}</Outside>;
    case 'HardBreak':
      return <br />;
    case 'Escape':
      return raw.slice(1);
    case 'Entity':
      return entities[raw] ?? raw;
    case 'HeaderMark':
    case 'EmphasisMark':
    case 'CodeMark':
    case 'QuoteMark':
      return null;
    default:
      return raw;
  }
}

const entities: Readonly<Record<string, string>> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&nbsp;': '\u00a0',
};

function linkOf(part: Part, text: string): ReactNode {
  const parts = partsOf(part);
  const [start, end] = parts.filter((one) => one.name === 'LinkMark');
  const address = parts.find((one) => one.name === 'URL');
  // A link by the name of an address elsewhere in the text stays as it was typed.
  if (!start || !end || !address) return text.slice(part.from, part.to);
  const content = inlineOf(part, text, start.to, end.from);
  if (part.name === 'Image') return content;
  return <Outside address={text.slice(address.from, address.to)}>{content}</Outside>;
}

/** The main process opens it in the browser of the user; every other kind of address is only text. */
function Outside({
  address,
  children,
}: {
  readonly address: string;
  readonly children: ReactNode;
}) {
  if (!/^https?:\/\//i.test(address)) return children;
  return (
    <a
      href={address}
      target="_blank"
      rel="noreferrer"
      onClick={(event) => {
        // Not a click on the value around it.
        event.stopPropagation();
      }}
    >
      {children}
    </a>
  );
}
