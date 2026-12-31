// What no import rule can say about the inspector (AP8, review of round 0), the
// palette and the context menu (AP11, review of round 0).

import { referenceContributions, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { isAppAction } from '../actions/app-actions.ts';

declare global {
  interface ImportMeta {
    glob: (
      patterns: readonly string[],
      options: { readonly query: '?raw'; readonly import: 'default'; readonly eager: true },
    ) => Readonly<Record<string, string>>;
  }
}

/** All code of the window, by its path from here. */
const everything = Object.entries(
  import.meta.glob(
    [
      '../**/*.{ts,tsx}',
      '../../../modules/*/src/ui/**/*.{ts,tsx}',
      '../../../../apps/desktop/src/renderer/**/*.{ts,tsx}',
    ],
    { query: '?raw', import: 'default', eager: true },
  ),
).filter(([name]) => !/\.test\.tsx?$/.test(name));

describe('the editor for Markdown', () => {
  // The first editor on a page decides whether the library writes a style block,
  // which the policy for content forbids. "markdown-editor.tsx" takes care of
  // that, so nobody else may make one.
  it('is made in one place only, and only there CodeMirror is used', () => {
    expect(everything.length).toBeGreaterThan(100);
    const users = everything.filter(([, text]) => /['"]@codemirror\//.test(text));
    expect(users.map(([name]) => name)).toEqual(['../fields/markdown-editor.tsx']);
    const makers = everything.filter(([, text]) => /new EditorView\b/.test(text));
    expect(makers.map(([name]) => name)).toEqual(['../fields/markdown-editor.tsx']);
  });
});

/** Without comments. */
const codeOf = (text: string) => text.replaceAll(/\/\*[^]*?\*\/|(?<!:)\/\/.*/g, '');

/** Modules, their relations, types and rules, as they are called in the files. */
const moduleNames = new Set([
  ...referenceContributions.map(({ id }) => id),
  ...referenceSchema.relations.map(({ id }) => id),
  ...referenceSchema.types.map(({ id }) => id),
]);
const fieldNames = new Set(
  [...referenceSchema.types, ...referenceSchema.relations].flatMap(({ props }) =>
    Object.keys(props),
  ),
);

/**
 * Names of a module in quotes ("element", "element.create", "props.date") and as
 * the keys of a table that says something for each of them (`element: 'cube'`).
 * The identifiers of the actions belong to the window (`appActions`), also where
 * one begins like a type: "view.navigation". `{ note: other }` names a variable.
 */
function namesIn(text: string): readonly string[] {
  const code = codeOf(text);
  const quoted = [...code.matchAll(/(['"`])((?:(?!\1)[^\n\\])*)\1/g)]
    .map(([, , word = '']) => word)
    .filter((word) => !isAppAction(word))
    .filter(
      (word) =>
        moduleNames.has(word.split('.')[0] ?? '') ||
        (word.startsWith('props.') && fieldNames.has(word.split('.')[1] ?? '')),
    );
  const keys = [...code.matchAll(/[{,]\s*(\w+):\s*(?:['"`[{(\d]|true\b|false\b|\w+ =>)/g)]
    .map(([, name = '']) => name)
    .filter((name) => moduleNames.has(name));
  return [...quoted, ...keys];
}

/** To the end of what is open here: past the bracket that closes it. */
function pastBracket(code: string, from: number): number {
  let depth = 1;
  let at = from;
  for (; at < code.length && depth > 0; at++) {
    if ('([{<'.includes(code.charAt(at))) depth++;
    else if (')]}>'.includes(code.charAt(at)) && code.charAt(at - 1) !== '=') depth--;
  }
  return at;
}

/** Back to where the expression begins that ends here: `graph.object(id)!` as a whole. */
function startOf(code: string, end: number): number {
  let at = end;
  for (;;) {
    const before = code.slice(0, at);
    const plain = /[\w$.?!]+$/.exec(before)?.[0].length ?? 0;
    if (plain > 0) at -= plain;
    // A dot that begins a new line
    else if (/\s$/.test(before) && /^\??\./.test(code.slice(at))) at = before.trimEnd().length;
    else if (/[)\]]$/.test(before)) {
      let depth = 0;
      do {
        at--;
        if (')]'.includes(code.charAt(at))) depth++;
        else if ('(['.includes(code.charAt(at))) depth--;
      } while (at > 0 && depth > 0);
    } else return at;
  }
}

/** `const DATE = 'date';`: what stands in the constants of this file, by their names. */
function constantsIn(code: string): ReadonlyMap<string, string> {
  const all = code.matchAll(
    /\bconst\s+([\w$]+)(?:\s*:[^=;]*)?\s*=\s*(['"`])([\w-]+)\2(?=\s*(?:as\s+const\s*)?;)/g,
  );
  return new Map([...all].map(([, name = '', , value = '']) => [name, value]));
}

/** With what `name` is compared in this code: `name === 'date'`, `case 'date':`, ... */
function comparedWith(name: string, code: string, constants: ReadonlyMap<string, string>) {
  const own = `(?<![\\w.$])${name.replaceAll('$', String.raw`\$`)}(?![\\w$])`;
  const word = /['"`]([\w-]+)['"`]|(?<![\w.$'"`-])([A-Za-z_$][\w$]*)(?![\w$'"`(-])/g;
  const texts = [
    ...code.matchAll(new RegExp(`${own}\\s*[!=]==?\\s*([\\w$]+|(['"\`])[\\w-]+\\2)`, 'g')),
    ...code.matchAll(new RegExp(`([\\w$]+|(['"\`])[\\w-]+\\2)\\s*[!=]==?\\s*${own}`, 'g')),
    ...code.matchAll(new RegExp(`\\[([^\\[\\]]*)\\]\\s*\\.includes\\(\\s*${own}\\s*\\)`, 'g')),
  ].map(([, text = '']) => text);
  for (const { 0: head, index } of code.matchAll(
    new RegExp(`\\bswitch\\s*\\(\\s*${own}\\s*\\)\\s*\\{`, 'g'),
  )) {
    const from = index + head.length;
    const cases = code.slice(from, pastBracket(code, from)).matchAll(/\bcase\s+([^:]+):/g);
    texts.push(...[...cases].map(([, text = '']) => text));
  }
  return texts.flatMap((text) =>
    [...text.matchAll(word)].map(([, quoted, constant = '']) => quoted ?? constants.get(constant)),
  );
}

/**
 * The fields that are read by their name out of the properties of an object:
 * `propsOf(x).date`, `['date']`, `const { date } = propsOf(x)`, the same behind a
 * cast or a variable, and the same for `x.props`, whatever stands in front of it,
 * and for `const { props } = x`. The name can stand in a constant of the file, or
 * be compared with those that `Object.entries` and `Object.keys` give. A path that
 * comes from outside is none.
 *
 * What it cannot see, because it reads text and no syntax tree: a name that is
 * put together, or that stands in a constant of another file; and properties, or
 * a list of their names, that are handed on to another function.
 */
function fieldsReadIn(text: string): readonly string[] {
  const code = codeOf(text);
  const found: string[] = [];
  const constants = constantsIn(code);
  /** Lists of names, and lists of pairs of name and value. */
  const lists = new Map<string, 'keys' | 'entries'>();
  /** What is called on such a list, one call behind the other: `.find(([name]) => …)`. */
  const followList = (kind: 'keys' | 'entries', from: number) => {
    let at = from;
    for (;;) {
      const [head, method = ''] = /^\s*(?:\?\.|\.)\s*(\w+)\s*\(/.exec(code.slice(at)) ?? [];
      if (head === undefined) return;
      const inside = at + head.length;
      at = pastBracket(code, inside);
      const given = code.slice(inside, at - 1);
      if (kind === 'keys' && /^(?:includes|indexOf|lastIndexOf)$/.test(method)) {
        const [, , quoted, constant = ''] = /^\s*(?:(['"`])([\w-]+)\1|([\w$]+))/.exec(given) ?? [];
        found.push(quoted ?? constants.get(constant) ?? '');
      }
      const parameter = kind === 'keys' ? /^\s*\(?\s*([\w$]+)/ : /^\s*\(\s*\[\s*([\w$]+)/;
      const name = given.includes('=>') ? parameter.exec(given)?.[1] : undefined;
      if (name !== undefined) {
        found.push(...comparedWith(name, given, constants).map((word) => word ?? ''));
      }
      // Behind these it is another list.
      if (/^(?:map|flatMap|reduce)$/.test(method)) return;
    }
  };
  const variables = new Set<string>();
  const follow = (start: number, end: number) => {
    const before = code.slice(0, start);
    // `Object.entries(` around it, or `for (const name in `
    const [call, kind] = /\bObject\.(keys|entries)\(\s*\(*$/.exec(before) ?? [];
    const names = call === undefined ? before : before.slice(0, -call.length);
    const [, first, single] =
      (kind === undefined
        ? /\bfor\s*\(\s*(?:const|let)\s+(?:\[\s*([\w$]+)[^\]]*\]|([\w$]+))\s+in\s+$/
        : /\bfor\s*\(\s*(?:const|let)\s+(?:\[\s*([\w$]+)[^\]]*\]|([\w$]+))\s+of\s+$/
      ).exec(names) ?? [];
    const looped = kind === 'entries' ? first : single;
    if (looped !== undefined) {
      const head = pastBracket(code, kind === undefined ? end : pastBracket(code, end));
      const isBlock = /^\s*\{/.exec(code.slice(head))?.[0].length;
      const to =
        isBlock === undefined ? code.indexOf(';', head) : pastBracket(code, head + isBlock);
      const body = code.slice(head, to < 0 ? undefined : to);
      found.push(...comparedWith(looped, body, constants).map((word) => word ?? ''));
    }
    if (kind === 'keys' || kind === 'entries') {
      const list = /(?:const|let)\s+([\w$]+)(?:\s*:[^=;]*)?\s*=\s*$/.exec(names)?.[1];
      const behind = pastBracket(code, end);
      if (list !== undefined && !/^\s*\??\./.test(code.slice(behind))) lists.set(list, kind);
      followList(kind, behind);
      return;
    }
    // Before it: `const { date: moment } = (`, or a variable that takes it on.
    const [, pattern, variable] =
      /(?:const|let)\s+(?:\{([^{}]*)\}|(\w+))(?:\s*:[^=;]*)?\s*=\s*\(*$/.exec(before) ?? [];
    if (pattern !== undefined) {
      for (const one of pattern.split(',')) {
        const word = /[\w$]+/.exec(one)?.[0] ?? '';
        found.push(/^\s*\[/.test(one) ? (constants.get(word) ?? word) : word);
      }
    }
    // Behind it: brackets, "!", a cast with the names in its type, then the name.
    let at = end;
    for (;;) {
      const rest = code.slice(at);
      const space = /^(?:\s|!(?!=)|\))+/.exec(rest)?.[0].length ?? 0;
      const cast = /^\s*(?:as|satisfies)\s+/.exec(rest)?.[0].length;
      if (cast !== undefined) {
        let to = at + cast;
        while (to < code.length && !/[;),=\n]/.test(code.charAt(to))) {
          to = '([{<'.includes(code.charAt(to)) ? pastBracket(code, to + 1) : to + 1;
        }
        found.push(
          ...[...code.slice(at + cast, to).matchAll(/(\w+)\??:/g)].map(([, name = '']) => name),
        );
        at = to;
      } else if (space > 0) at += space;
      else break;
    }
    const [, dotted, inBrackets, constant = ''] =
      /^(?:\?\.|\.)?(?:(\w+)|\[\s*(?:['"`](\w+)['"`]|([\w$]+))\s*\])/.exec(code.slice(at)) ?? [];
    const name = /^[?.[]/.test(code.charAt(at))
      ? (dotted ?? inBrackets ?? constants.get(constant))
      : undefined;
    if (name !== undefined) found.push(name);
    else if (variable !== undefined) variables.add(variable);
  };
  for (const { 0: call, index } of code.matchAll(/\bpropsOf\(/g)) {
    follow(index, pastBracket(code, index + call.length));
  }
  // Behind a name, a bracket or "!", also on a line of its own.
  const access = /(?<=[\w$)\]!]\s*)(?:\??\.props\b|(?:\?\.)?\[\s*['"`]props['"`]\s*\])/g;
  for (const { 0: props, index } of code.matchAll(access)) {
    follow(startOf(code, index), index + props.length);
  }
  // `const { props } = x`, `for (const { props } of all)`, `({ props }) =>`
  const taken = [
    ...code.matchAll(/(?:const|let)\s+\{((?:[^{}]|\{[^{}]*\})*)\}/g),
    ...code.matchAll(/\(\s*\{([^{}]*)\}(?:\s*:[^()]*)?\)\s*=>/g),
    // `function momentOf(at: number, { props }: ModelObject)`
    ...[...code.matchAll(/\bfunction\b\s*\w*\s*(?:<[^()]*>)?\(/g)].flatMap(({ 0: head, index }) => {
      const from = index + head.length;
      const parameters = code.slice(from - 1, pastBracket(code, from));
      return [...parameters.matchAll(/[(,]\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)];
    }),
  ];
  for (const [, pattern = ''] of taken) {
    const [own, inner, name] = /\bprops\b(?:\s*:\s*(?:\{([^{}]*)\}|(\w+)))?/.exec(pattern) ?? [];
    if (inner !== undefined) found.push(...(inner.match(/\w+/g) ?? []));
    else if (own !== undefined) variables.add(name ?? 'props');
  }
  for (const variable of variables) {
    for (const { index } of code.matchAll(new RegExp(`(?<![\\w.])${variable}\\b`, 'g'))) {
      follow(index, index + variable.length);
    }
  }
  for (const [list, kind] of lists) {
    for (const { index } of code.matchAll(new RegExp(`(?<![\\w.])${list}\\b`, 'g'))) {
      followList(kind, index + list.length);
    }
  }
  return found.filter((name) => fieldNames.has(name));
}

describe('a name of a module', () => {
  it.each([
    [
      "const canBeMade = ['element', 'function', 'note'] as const;",
      ['element', 'function', 'note'],
    ],
    ["const actions = {\n  element: 'object.new-element',\n  note: 'x',\n};", ['element', 'note']],
    ['const icons = { requirement: { icon: 1 } };', ['requirement']],
    ['if (object.type === `interface`) return;', ['interface']],
    ["execute('element.create', {})", ['element.create']],
    ["valueAt(note, 'props.date')", ['props.date']],
    ["relation === 'depends-on'", ['depends-on']],
  ])('is found in %s', (code, names) => {
    expect(namesIn(code)).toEqual(names);
  });

  it.each([
    "app.actions.state('view.navigation')",
    "'object.new-requirement': 'add'",
    'notes.map(({ other }) => ({ note: other, date }))',
    '// "element" stands in a comment, and in /* note: 1 */',
    "case 'action': return entry.kind;",
  ])('is not seen in %s', (code) => {
    expect(namesIn(code)).toEqual([]);
  });

  it.each([
    "date: propsOf(other)['date']",
    'propsOf(other).date',
    'propsOf(graph.object(id))?.date',
    'const { date } = propsOf(other);',
    'const { other: x, date: moment = 1 } = propsOf(other);',
    'const { date }: Props = propsOf(other);',
    'const moment = (propsOf(other) as { readonly date?: string }).date;',
    "const moment = (propsOf(other) as unknown as Note)['date'];",
    'const { date } = propsOf(other) as { readonly date?: string };',
    'const props = propsOf(other);\nreturn props.date;',
    'const props = propsOf(other) as Note;\nconst { date } = props;',
    "note.props['date']",
    "(note['props'] as Note).date",
    "(other as unknown as { props: Record<string, unknown> }).props['date']",
    "graph.object(other.id)?.props['date']",
    "other!.props['date']",
    "[other][0]?.props['date']",
    "const { props } = other;\nreturn props['date'];",
    "const { id, props: own } = graph.object(other.id) ?? none;\nreturn own['date'];",
    'const { date } = graph.object(other.id)!.props;',
    'const { date } = graph\n  .object(other.id)\n  .props;',
    'const own = [other][0]!.props;\nreturn own.date;',
    "for (const { props } of notes) dates.push(props['date']);",
    "notes.map(({ props }) => props['date'])",
    'const { props: { date } } = other;',
    "function momentOf({ props }: ModelObject) { return props['date']; }",
    'function momentOf(at: number, { id, props: own }: ModelObject) {\n  return own.date;\n}',
    'function momentOf<T extends ModelObject>({ props: { date } }: T): unknown { return date; }',
    'const momentOf = function ({ props }: ModelObject) { return props.date; };',
    // The name in a constant
    "const DATE = 'date';\nreturn propsOf(other)[DATE];",
    "const DATE = 'date' as const;\nreturn other.props[DATE];",
    "const field: string = 'date';\nconst { props } = other;\nreturn props[field];",
    "const DATE = 'date';\nconst { [DATE]: moment } = propsOf(other);",
    // The name out of a list of all names
    "Object.entries(other.props).find(([name]) => name === 'date')",
    "Object.entries(propsOf(other)).filter(([, value]) => value).find(([key]) => 'date' === key)",
    "Object.entries(propsOf(other) as Props).filter(([key]) => ['date', 'x'].includes(key))",
    "Object.keys(propsOf(other)).includes('date')",
    "Object.keys(propsOf(other)).some((name) => name !== 'date')",
    "Object.keys(propsOf(other)).some((name) => {\n  switch (name) {\n    case 'date':\n  }\n})",
    "const DATE = 'date';\nObject.keys(propsOf(other)).indexOf(DATE)",
    "const names = Object.keys(other.props);\nif (names.includes('date')) return;",
    "const { props } = other;\nconst all = Object.entries(props);\nall.find(([key]) => key === 'date');",
    "for (const [key, value] of Object.entries(propsOf(other))) {\n  if (key === 'date') use(value);\n}",
    "for (const key of Object.keys(other.props)) if (key === 'date') return;",
    "for (const key in propsOf(other)) if (key === 'date') return;",
  ])('is found as a field in %s', (code) => {
    expect(new Set(fieldsReadIn(code))).toEqual(new Set(['date']));
  });

  it.each([
    'valueAt(object, date.path)',
    'propsOf(object)[name]',
    'const { date } = props;',
    'props.onDate(date); entry.kind',
    'Object.keys(propsOf(object)).length; field.date',
    'const { props, title } = object;\nreturn Object.keys(props).length + field.date;',
    'graph.object(id)?.props[name]; entry.date',
    'function Row({ field, props }: RowProps) { return props[field.path] ?? field.date; }',
    'function Row(props: RowProps) { return props.date; }',
    // Not the name is compared, but the value, or something else
    "Object.entries(propsOf(object)).filter(([, value]) => value === 'date')",
    "Object.entries(propsOf(object)).map(([name, value]) => ({ name, value, kind: 'date' }))",
    "Object.entries(propsOf(object)).map(([, value]) => value).includes('date')",
    "Object.entries(propsOf(object)).filter(([name]) => name !== field.path); kind === 'date'",
    "Object.keys(propsOf(object)).filter((name) => known.has(name)); names.includes('date')",
    "Object.keys(field).includes('date')",
    "for (const [name] of Object.entries(propsOf(object))) {\n  use(name);\n}\nif (name === 'date') return;",
    "const name = readName();\nconst DATE = 'date';\nreturn propsOf(object)[name];",
  ])('is not seen as a field in %s', (code) => {
    expect(fieldsReadIn(code)).toEqual([]);
  });
});

// docs/architecture/04-code-aufbau.md, section 3: "ui" knows no single module.
describe('the inspector, the palette and the context menu', () => {
  const places = [
    './',
    '../palette/',
    '../context-menu/',
    '../actions/new-object',
    '../actions/object-actions',
  ];
  const theirs = everything.filter(([name]) => places.some((place) => name.startsWith(place)));

  it('are all looked at', () => {
    for (const place of places) {
      expect(theirs.filter(([name]) => name.startsWith(place)).length, place).toBeGreaterThan(0);
    }
  });

  it('name no module, none of its relations, rules, types and fields', () => {
    const found = theirs.flatMap(([name, text]) => namesIn(text).map((word) => `${name}: ${word}`));
    expect(found).toEqual([]);
  });

  it('read no field of a module by its name', () => {
    const found = theirs.flatMap(([name, text]) =>
      fieldsReadIn(text).map((field) => `${name}: ${field}`),
    );
    expect(found).toEqual([]);
  });
});

describe('the list behind the palette', () => {
  // docs/architecture/07-pakete.md, note 4: another list can take its place.
  it('is the only one who knows the library "cmdk", also by the marks that it leaves', () => {
    const users = everything.filter(([, text]) => /cmdk/.test(codeOf(text)));
    expect(users.map(([name]) => name)).toEqual(['../palette/command-list.tsx']);
  });
});
