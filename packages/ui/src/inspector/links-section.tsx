import type { ModelObject } from '@platform/core/model';
import { inspectorTexts } from '@platform/texts';
import { useMemo, useState } from 'react';
import { useGraph, useVisibleModel } from '../state/context.ts';
import { AddLink } from './add-link.tsx';
import { InspectorSection, useClaim } from './inspector-section.tsx';
import {
  filterOf,
  isWanted,
  nameOfSide,
  readingOf,
  sideName,
  sidesOf,
  type LinkSide,
} from './link-choices.ts';
import { LinkRows } from './link-rows.tsx';

export interface LinksSectionProps {
  readonly object: ModelObject;
  /** Names of what other sections show. */
  readonly claimed: ReadonlySet<string>;
}

/** All links of an object, by relation and direction (docs/design.md, 11.5). */
export function LinksSection({ object, claimed }: LinksSectionProps) {
  const count = useLinkCount(object);
  const { schema } = useGraph();
  const groups = useMemo(() => sidesOf(schema, object.type), [schema, object.type])
    .filter((side) => !claimed.has(nameOfSide(side)))
    .map((side) => ({ side, count: count(side) }));
  const shown = groups.filter((one) => one.count > 0 || isWanted(object.type, one.side));
  return (
    <InspectorSection count={groups.reduce((sum, one) => sum + one.count, 0)}>
      {shown.length === 0 && (
        <div className="link-row link-row--none">{inspectorTexts.noLinks}</div>
      )}
      {shown.map(({ side }) => (
        <LinkGroup key={nameOfSide(side)} object={object} side={side} />
      ))}
    </InspectorSection>
  );
}

/** Links to objects of hidden modules count: they stand there as a number. */
function useLinkCount({ id }: ModelObject): (side: LinkSide) => number {
  const { graph, hiddenLinks } = useVisibleModel();
  return (side) => graph.linksOf(id, filterOf(side)).length + hiddenLinks(id, filterOf(side));
}

function LinkGroup({ object, side }: { readonly object: ModelObject; readonly side: LinkSide }) {
  const { isModuleVisible } = useVisibleModel();
  const [showAll, setShowAll] = useState(false);
  const show = () => {
    setShowAll(true);
  };
  const reading = readingOf(side);
  return (
    <div className="link-group" role="group" aria-label={reading}>
      <div className="link-group__head">
        {reading}
        {/* What a hidden module links can only be counted (muster/05-inspector.html). */}
        {isModuleVisible(side.relation.module) && (
          <AddLink object={object.id} type={object.type} side={side} onAdded={show} />
        )}
      </div>
      <LinkRows object={object.id} side={side} showAll={showAll} onShowAll={show} />
    </div>
  );
}

export interface LinkedObjectsSectionProps {
  readonly object: ModelObject;
  /** Which links it shows. They then no longer stand below "Links". */
  readonly relation: string;
  readonly direction: 'out' | 'in';
  /** Path of a field of the other object that stands at the end of its row: "status". */
  readonly detail?: string;
}

/**
 * For a module: a section with everything that one of its relations leads to,
 * such as "Requirements" at an element (docs/design.md, 11.2). Its title is that
 * of the contribution.
 */
export function LinkedObjectsSection(props: LinkedObjectsSectionProps) {
  const { object, relation, direction, detail } = props;
  useClaim(sideName(relation, direction));
  const count = useLinkCount(object);
  const { schema } = useGraph();
  const [showAll, setShowAll] = useState(false);
  const side = useMemo(
    () =>
      sidesOf(schema, object.type).find((one) => nameOfSide(one) === sideName(relation, direction)),
    [schema, object.type, relation, direction],
  );
  if (!side) return null;
  return (
    <InspectorSection
      count={count(side)}
      action={(open) => (
        <AddLink
          object={object.id}
          type={object.type}
          side={side}
          onAdded={() => {
            setShowAll(true);
            open();
          }}
        />
      )}
    >
      <LinkRows
        object={object.id}
        side={side}
        detail={detail}
        showAll={showAll}
        onShowAll={() => {
          setShowAll(true);
        }}
      />
    </InspectorSection>
  );
}
