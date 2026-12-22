import {
  keyOf,
  objectViolations,
  titleOf,
  type GraphReader,
  type ModelObject,
} from '@platform/core/model';
import { inspectorTexts, pageText } from '@platform/texts';
import { useCallback, useMemo, useRef, useState } from 'react';
import { objectIcon } from '../components/object-ref.tsx';
import { ScrollArea } from '../components/scroll-area.tsx';
import { Status } from '../components/status.tsx';
import {
  faultOf,
  fieldAt,
  fieldsOf,
  unknownFieldsOf,
  valueAt,
  type Field,
} from '../fields/field.ts';
import {
  useApp,
  useFindings,
  useSession,
  useSessionState,
  useVisibleModel,
} from '../state/context.ts';
import { visibleContributions } from '../state/visibility.ts';
import { InspectorHead, ObjectActions } from './inspector-head.tsx';
import { InspectorSection, SectionPlaceProvider } from './inspector-section.tsx';
import { LinksSection } from './links-section.tsx';
import { objectMenu } from './object-menu.ts';
import { ObjectTitle, type TitleHandle } from './object-title.tsx';
import { PropertyRow } from './property-row.tsx';
import { saveObject } from './saving.ts';

/** One object: head, properties, links, the sections of the modules (docs/design.md, 11). */
export function ObjectInspector({ object }: { readonly object: ModelObject }) {
  const { moduleUis } = useApp();
  const { isModuleVisible } = useVisibleModel();
  const [isLinking, setIsLinking] = useState(false);
  const title = useRef<TitleHandle>(null);
  const objects = useMemo(() => [object.id], [object.id]);

  const [claimed, setClaimed] = useState<ReadonlySet<string>>(new Set());
  const claim = useCallback((side: string) => {
    setClaimed((now) => new Set(now).add(side));
    return () => {
      setClaimed((now) => new Set([...now].filter((one) => one !== side)));
    };
  }, []);

  const { type } = object;
  const sections = visibleContributions(moduleUis, isModuleVisible, (ui) =>
    ui.inspector?.filter(({ types }) => types.includes(type)),
  );
  const key = keyOf(object);
  return (
    <>
      <InspectorHead
        icon={objectIcon(object)}
        name={key !== undefined && <span className="key">{key}</span>}
        menu={
          <ObjectActions
            objects={objects}
            isLinking={isLinking}
            onLinkingChange={setIsLinking}
            items={(app) =>
              objectMenu(app, {
                linkTo: () => {
                  setIsLinking(true);
                },
                rename: () => title.current?.edit(),
              })
            }
          />
        }
      >
        <ObjectTitle object={object} ref={title} />
        <ObjectState object={object} />
      </InspectorHead>
      <ScrollArea className="insp-body">
        <SectionPlaceProvider
          value={{ id: 'properties', title: inspectorTexts.properties, type, claim }}
        >
          <InspectorSection>
            <ObjectProperties object={object} />
          </InspectorSection>
        </SectionPlaceProvider>
        <SectionPlaceProvider value={{ id: 'links', title: inspectorTexts.links, type, claim }}>
          <LinksSection object={object} claimed={claimed} />
        </SectionPlaceProvider>
        {sections.map(({ id, title: name, content: Content }) => (
          <SectionPlaceProvider key={id} value={{ id, title: pageText(name), type, claim }}>
            <Content object={object} />
          </SectionPlaceProvider>
        ))}
      </ScrollArea>
    </>
  );
}

/**
 * States that the modules find out (docs/design.md, section 13). What the rule
 * is, only the module knows; here stands how its finding looks at the object.
 */
const states = {
  'architecture.unplaced-elements': {
    tone: 'neutral',
    icon: 'unplaced',
    word: inspectorTexts.notPlaced,
  },
  'architecture.interface-ends': {
    tone: 'attention',
    icon: 'warning',
    word: inspectorTexts.incomplete,
  },
} as const;

function ObjectState({ object }: { readonly object: ModelObject }) {
  const findings = useFindings() ?? [];
  const found = Object.entries(states).find(([rule]) =>
    findings.some((finding) => finding.rule === rule && finding.objects.includes(object.id)),
  );
  return found ? <Status {...found[1]} /> : null;
}

function ObjectProperties({ object }: { readonly object: ModelObject }) {
  const session = useSession();
  const whole = useSessionState((state) => state.graph);
  return shownFields(whole, object).map(({ field, canClear }) => (
    <PropertyRow
      key={field.path}
      field={field}
      value={valueAt(object, field.path)}
      fault={faultOf(whole, object, field)}
      objectName={titleOf(object)}
      {...(canClear !== undefined && { canClear })}
      onSave={saveObject(session, object, field)}
    />
  ));
}

interface ShownField {
  readonly field: Field;
  readonly canClear?: boolean;
}

/** What `object.update` can take away, although it has no field. */
const clearable = ['status', 'variants', 'props'];

/**
 * The fields of the type. Key and title stand in the head, so they are here
 * only if something is wrong with them. Behind them comes what a finding can
 * point at and what no field shows: faulty parts and unknown fields.
 */
function shownFields(graph: GraphReader, object: ModelObject): readonly ShownField[] {
  const { type } = object;
  const fields = fieldsOf(graph, type);
  const isInHead = ({ path }: Field) => path === 'key' || path === 'title';
  const shown = fields.filter(
    (field) => !isInHead(field) || faultOf(graph, object, field) !== undefined,
  );
  const covered = (path: string) =>
    fields.some((field) => path === field.path || path.startsWith(`${field.path}.`));
  const faulty = objectViolations(graph, object)
    .map(({ path }) => path.join('.'))
    .filter((path) => !covered(path))
    // A list or a group is one value: "variants.0" belongs to "variants".
    .map((path) => {
      const [first = '', second] = path.split('.');
      return first === 'props' && second !== undefined ? `props.${second}` : first;
    });
  return [
    ...shown.map((field) => ({ field })),
    ...[...new Set(faulty)].map((path) => ({
      field: fieldAt([], path, type),
      canClear: clearable.includes(path.split('.')[0] ?? ''),
    })),
    ...unknownFieldsOf(graph, object).map((field) => ({ field })),
  ];
}
