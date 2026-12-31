// The search for objects behind the palette (docs/design.md, 8.19). The service
// finds; here is only which answer counts and what stands beside a hit.

import {
  ROOT_TYPE,
  STRUCTURE_RELATION,
  titleOf,
  type GraphReader,
  type ModelObject,
} from '@platform/core/model';
import type { SearchHit } from '@platform/protocol';
import { tableTexts } from '@platform/texts';
import { useEffect, useMemo, useRef, useState } from 'react';
import { fieldsOf, valueAt } from '../fields/field.ts';
import { textOfValue } from '../fields/value-text.ts';
import type { App } from '../state/app.ts';
import { useApp } from '../state/context.ts';
import type { Session } from '../state/session.ts';
import { viewsOf } from './palette-entries.ts';

export interface HitGroup {
  readonly type: string;
  /** The best one first. */
  readonly hits: readonly SearchHit[];
}

export interface Found {
  /** What was searched for. While the user types on, it is an older text. */
  readonly text: string;
  readonly groups: readonly HitGroup[];
}

const nothing: Found = { text: '', groups: [] };

/** The types that have a table, in the order of the navigation; those of hidden modules have none. */
const searchedTypes = (app: App): readonly string[] =>
  viewsOf(app).flatMap(({ page }) => page.tableOf ?? []);

/** What the service has found last. A newer answer is never replaced by an older one. */
export function useSearch(session: Session | undefined, text: string, most: number): Found {
  const app = useApp();
  const [found, setFound] = useState(nothing);
  const asked = useRef(0);
  const wanted = text.trim();

  useEffect(() => {
    const turn = ++asked.current;
    if (!session || wanted === '') return;
    // One question for each type, so that no answer is longer than what is shown.
    const answers = searchedTypes(app).map(async (type) => {
      const params = { sessionId: session.sessionId, text: wanted, types: [type], limit: most };
      return { type, answer: await app.client.call('session.search', params) };
    });
    Promise.all(answers).then((all) => {
      if (turn !== asked.current) return;
      const refused = all.find(({ answer }) => !answer.ok)?.answer;
      if (refused && !refused.ok) app.messages.refused(refused.error);
      const groups = all.flatMap(({ type, answer }) =>
        answer.ok && answer.result.length > 0 ? [{ type, hits: answer.result }] : [],
      );
      setFound({ text: wanted, groups });
    }, app.messages.unexpected);
  }, [app, session, wanted, most]);

  // Nobody looks for nothing, and nothing is found at once.
  return useMemo(() => (wanted === '' ? nothing : found), [wanted, found]);
}

/** Where it lies or how it stands, at the end of the row: "Mainboard", "Approved", "2026-12-19". */
export function hintOf(graph: GraphReader, object: ModelObject): string {
  if (object.type === ROOT_TYPE) {
    if (object.id === graph.project.root) return '';
    const [link] = graph.linksOf(object.id, { type: STRUCTURE_RELATION, direction: 'in' });
    const parent = link && graph.object(link.source);
    return parent ? (titleOf(parent) ?? '') : tableTexts.notPlaced;
  }
  const fields = fieldsOf(graph, object.type);
  const status = fields.find(({ kind }) => kind === 'state');
  if (status) return textOfValue(status, valueAt(object, status.path), graph);
  // The schema says which types have a moment; no name of a module stands here.
  const date = fields.find(({ kind }) => kind === 'datetime');
  // "2026-12-19 14:05": the day is enough here.
  return date ? textOfValue(date, valueAt(object, date.path), graph).slice(0, 10) : '';
}

export interface Excerpt {
  readonly text: string;
  readonly start: number;
  readonly length: number;
}

/** How much stands before the found part, so that it can still be seen in a narrow row. */
const BEFORE = 24;
/** The same in a title that does not fit into its row (docs/design.md, 8.19). */
export const BEFORE_IN_TITLE = 12;

/**
 * The line of a longer text in which something was found. It begins at a word
 * shortly before it, or at least at a whole character.
 */
export function excerptOf(text: string, start: number, length: number, before = BEFORE): Excerpt {
  const from = text.lastIndexOf('\n', start - 1) + 1;
  const end = text.indexOf('\n', start + length);
  const line = text.slice(from, end < 0 ? undefined : end);
  const place = start - from;
  if (place <= before) return { text: line, start: place, length };
  const earliest = place - before;
  const gap = line.indexOf(' ', earliest - 1);
  const cut = gap >= 0 && gap + 1 < place ? gap + 1 : characterFrom(line, earliest, place);
  return { text: `…${line.slice(cut)}`, start: place - cut + 1, length };
}

const characters = new Intl.Segmenter('en', { granularity: 'grapheme' });

/**
 * Where the first whole character begins from here on. One that the user sees
 * can take up many places: an emoji, a letter with an accent of its own.
 */
function characterFrom(text: string, earliest: number, latest: number): number {
  for (const { index } of characters.segment(text)) {
    if (index >= earliest) return Math.min(index, latest);
  }
  return latest;
}
