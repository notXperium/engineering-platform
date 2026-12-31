import type { GraphReader, Id, JsonValue, ModelObject } from '@platform/core/model';
import { actionTexts, countOf, inspectorTexts } from '@platform/texts';
import { useState } from 'react';
import { useStore } from 'zustand';
import { Button } from '../components/button.tsx';
import { ScrollArea } from '../components/scroll-area.tsx';
import { faultOf, fieldsOf, valueAt, type Field } from '../fields/field.ts';
import { isIconName } from '../icons/icon.tsx';
import { useApp, useGraph, useSession, useSessionState } from '../state/context.ts';
import { InspectorHead, MoreActions, ObjectActions } from './inspector-head.tsx';
import { InspectorSection, SectionPlaceProvider } from './inspector-section.tsx';
import { MOST_LINKED_AT_ONCE } from './link-choices.ts';
import { linkMenu, objectMenu } from './object-menu.ts';
import { PropertyRow } from './property-row.tsx';
import { saveObjects } from './saving.ts';

/** Several objects: what they have in common, and what can be done with all (docs/design.md, 11.6). */
export function ManyInspector({ ids }: { readonly ids: readonly Id[] }) {
  const app = useApp();
  const graph = useGraph();
  const [isLinking, setIsLinking] = useState(false);
  useStore(app.actions.store);
  // All of them, also what the view on the screen does not show.
  const { beside } = app.actions;
  const objects = ids.map((id) => graph.object(id)).filter((object) => object !== undefined);
  const types = [...new Set(objects.map(({ type }) => type))];
  const [only = 'object', ...others] = types;
  // Links can be among them, from the graph.
  const isPure = objects.length === ids.length;
  const type = isPure && others.length === 0 ? only : 'object';
  const canLink = isPure && ids.length <= MOST_LINKED_AT_ONCE;
  const link = () => {
    if (canLink) setIsLinking(true);
  };
  const isAllLinks = objects.length === 0;
  const count = isAllLinks ? inspectorTexts.linkCount(ids.length) : countOf(type, ids.length);
  const icon = isAllLinks ? 'link' : isIconName(type) ? type : undefined;
  return (
    <>
      <InspectorHead
        icon={icon}
        name={<span className="insp-head__count">{count}</span>}
        menu={
          isPure ? (
            <ObjectActions
              objects={ids}
              isLinking={isLinking}
              onLinkingChange={(isOpen) => {
                setIsLinking(isOpen && canLink);
              }}
              items={() =>
                objectMenu(app, {
                  linkTo: canLink ? link : undefined,
                  rename: undefined,
                })
              }
            />
          ) : (
            <MoreActions items={linkMenu} />
          )
        }
      >
        <h3 className="insp-head__heading">
          <span className="insp-head__text">{inspectorTexts.selected(count)}</span>
        </h3>
      </InspectorHead>
      <ScrollArea className="insp-body">
        {isPure && (
          <SectionPlaceProvider
            value={{
              id: 'properties',
              title: inspectorTexts.properties,
              type,
              claim: () => () => undefined,
            }}
          >
            <InspectorSection>
              <CommonProperties objects={objects} types={types} type={type} />
            </InspectorSection>
          </SectionPlaceProvider>
        )}
        <div className="insp-actions">
          <Button
            icon="link"
            label={actionTexts['object.link-to']}
            disabled={!canLink}
            onClick={link}
          />
          <Button
            icon="trash"
            label={actionTexts['object.delete']}
            disabled={!beside.state('object.delete').enabled}
            onClick={() => {
              beside.run('object.delete');
            }}
          />
        </div>
      </ScrollArea>
    </>
  );
}

interface CommonPropertiesProps {
  readonly objects: readonly ModelObject[];
  readonly types: readonly string[];
  readonly type: string;
}

function CommonProperties({ objects, types, type }: CommonPropertiesProps) {
  const session = useSession();
  const whole = useSessionState((state) => state.graph);
  const [first] = objects;
  if (!first) return null;
  const ids = objects.map(({ id }) => id);
  return commonFields(whole, types).map((field) => {
    const value = valueAt(first, field.path);
    const isMixed = objects.some((object) => !isSame(valueAt(object, field.path), value));
    return (
      <PropertyRow
        key={field.path}
        field={field}
        value={isMixed ? undefined : value}
        isMixed={isMixed}
        fault={isMixed ? undefined : faultOf(whole, first, field)}
        objectName={countOf(type, ids.length)}
        onSave={saveObjects(session, ids, type, field)}
      />
    );
  });
}

/** Records are in normal form, so the same value has the same text. */
const isSame = (a: JsonValue | undefined, b: JsonValue | undefined): boolean =>
  JSON.stringify(a) === JSON.stringify(b);

/**
 * What every one of the types has, with the same choices. Each object has a
 * title and a key of its own, so nobody gives them all the same.
 */
export function commonFields(graph: GraphReader, types: readonly string[]): readonly Field[] {
  const [first = [], ...others] = types.map((type) => fieldsOf(graph, type));
  const formOf = ({ path, kind, options, units, targets }: Field) =>
    JSON.stringify([path, kind, options, units, targets]);
  const inOthers = others.map((fields) => new Set(fields.map(formOf)));
  return first
    .filter(({ path }) => path !== 'key' && path !== 'title')
    .filter((field) => inOthers.every((forms) => forms.has(formOf(field))));
}
