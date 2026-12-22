import type { Id, Link } from '@platform/core/model';
import { fieldName, inspectorTexts } from '@platform/texts';
import { ObjectRef } from '../components/object-ref.tsx';
import { ScrollArea } from '../components/scroll-area.tsx';
import { useGraph } from '../state/context.ts';
import { useGoTo } from './go-to.ts';
import { InspectorHead, MoreActions } from './inspector-head.tsx';
import { InspectorSection, SectionPlaceProvider } from './inspector-section.tsx';
import { readingOf } from './link-choices.ts';
import { LinkProperties } from './link-rows.tsx';
import { linkMenu } from './object-menu.ts';

/** A link that is selected itself, as a line in the graph (docs/design.md, 11.7). */
export function LinkInspector({ link }: { readonly link: Link }) {
  const { schema } = useGraph();
  const relation = schema.relations.find(({ id }) => id === link.type);
  const reading = relation ? readingOf({ relation, direction: 'out' }) : link.type;
  return (
    <>
      <InspectorHead icon="link" name={null} menu={<MoreActions items={linkMenu} />}>
        <h3 className="insp-head__heading">
          <span className="insp-head__text">{reading}</span>
        </h3>
      </InspectorHead>
      <ScrollArea className="insp-body">
        <SectionPlaceProvider
          value={{
            id: 'properties',
            title: inspectorTexts.properties,
            type: link.type,
            claim: () => () => undefined,
          }}
        >
          <InspectorSection>
            <EndRow path="source" id={link.source} />
            <EndRow path="target" id={link.target} />
            <LinkProperties link={link} name={reading} />
          </InspectorSection>
        </SectionPlaceProvider>
      </ScrollArea>
    </>
  );
}

function EndRow({ path, id }: { readonly path: 'source' | 'target'; readonly id: Id }) {
  const graph = useGraph();
  const goTo = useGoTo();
  const object = graph.object(id);
  return (
    <div className="prop">
      <span className="prop__label">{fieldName(path, 'link')}</span>
      <div className="prop__value prop__value--plain">
        {object && (
          <ObjectRef
            object={object}
            onSelect={() => {
              goTo(id);
            }}
          />
        )}
      </div>
    </div>
  );
}
