import { titleOf, type Id, type JsonValue, type ModelObject } from '@platform/core/model';
import { tableTexts, valueTexts } from '@platform/texts';
import { HiddenObjects, ObjectRef } from '../components/object-ref.tsx';
import { Status } from '../components/status.tsx';
import { Tag } from '../components/tag.tsx';
import { Shortened, Tooltip } from '../components/tooltip.tsx';
import { Icon } from '../icons/icon.tsx';
import { useApp, useSession, useSessionState, useVisibleModel } from '../state/context.ts';
import { stateOf, type Fault, type Field } from './field.ts';
import { fittingTags } from './tag-room.ts';
import { chosenOf, firstLine, labelOf, numberText, quantityOf, textOfValue } from './value-text.ts';

export interface FieldValueProps {
  readonly field: Field;
  readonly value: JsonValue | undefined;
  /** From `faultOf`: the value is then shown as it stands in the file. */
  readonly fault?: Fault | undefined;
  /**
   * How wide it may get, in pixels. With it, everything stays on one line, and
   * what has no room is counted: "+2". Without it, tags go on in the next line.
   */
  readonly width?: number;
  /** Leaves the tooltip of a shortened text away: a long table has too many of them. */
  readonly quiet?: boolean;
}

/** A value as it is read, by its data type (docs/design.md, 10.7). Nothing for an empty one. */
export function FieldValue(props: FieldValueProps) {
  const { field, value, fault, width, quiet = false } = props;
  if (fault) return <FaultyValue fault={fault} />;
  if (value === undefined) return null;
  // Whatever is no fault has the type of the field.
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  switch (field.kind) {
    case 'key':
      return <span className="key">{text}</span>;
    case 'text':
      return <Line text={firstLine(text)} quiet={quiet} />;
    case 'integer':
    case 'number':
      return <span>{numberText(Number(value))}</span>;
    case 'quantity':
      return <QuantityValue value={value} />;
    case 'state': {
      const { tone, icon } = stateOf(text);
      return <Status tone={tone} icon={icon} word={labelOf(field, text)} />;
    }
    case 'choices':
      return (
        <Tags texts={chosenOf(field, value).map((one) => labelOf(field, one))} {...{ width }} />
      );
    case 'boolean':
      return value === true ? <Icon name="check" /> : null;
    case 'object':
      return <References ids={[text]} />;
    case 'objects':
      return <References ids={value as readonly Id[]} />;
    case 'other':
      return <code className="field-raw">{text}</code>;
    case 'string':
    case 'choice':
    case 'phase':
    case 'date':
    case 'datetime':
      return <PlainText field={field} value={value} quiet={quiet} />;
  }
}

function PlainText({
  field,
  value,
  quiet,
}: Required<Pick<FieldValueProps, 'field' | 'quiet'>> & {
  readonly value: JsonValue;
}) {
  const graph = useSessionState((state) => state.graph);
  return <Line text={textOfValue(field, value, graph)} quiet={quiet} />;
}

function Line({ text, quiet }: { readonly text: string; readonly quiet: boolean }) {
  return quiet ? <span className="shortened">{text}</span> : <Shortened text={text} />;
}

/** Word for word from the file. The sentence that says why stands in its tooltip. */
function FaultyValue({ fault }: { readonly fault: Fault }) {
  const { raw, sentence } = fault;
  return (
    <Tooltip text={sentence}>
      {raw === undefined ? (
        <span className="status status--negative" role="img" aria-label={sentence}>
          <Icon name="problem" />
        </span>
      ) : (
        <code className="field-raw field-raw--faulty">{raw}</code>
      )}
    </Tooltip>
  );
}

function QuantityValue({ value }: { readonly value: JsonValue }) {
  const quantity = quantityOf(value);
  if (!quantity) return null;
  return (
    <>
      <span className="field-quantity">
        {numberText(quantity.value)} <span className="field-quantity__unit">{quantity.unit}</span>
      </span>
      {quantity.isTotal && <Tag text={valueTexts.total} />}
    </>
  );
}

function Tags({
  texts,
  width,
}: {
  readonly texts: readonly string[];
  readonly width?: number | undefined;
}) {
  const count = width === undefined ? texts.length : fittingTags(texts, width);
  return (
    <>
      {texts.slice(0, count).map((text) => (
        <Tag key={text} text={text} />
      ))}
      <More count={texts.length - count} />
    </>
  );
}

function More({ count }: { readonly count: number }) {
  return count > 0 && <span className="field-more">{tableTexts.moreValues(count)}</span>;
}

/** The first object and how many more there are; those of hidden modules only as a number. */
function References({ ids }: { readonly ids: readonly Id[] }) {
  const { zones } = useApp();
  const session = useSession();
  const { graph, isObjectVisible } = useVisibleModel();
  const objects = ids.map((id) => graph.object(id)).filter((one) => one !== undefined);
  const hidden = ids.filter((id) => !isObjectVisible(id)).length;
  const [first, ...others] = objects;
  return (
    <>
      {first && (
        <ObjectRef
          object={first}
          onSelect={() => {
            session.select([first.id]);
          }}
          onOpen={() => {
            session.frame.setState({ inspector: true });
            // It may only now come onto the screen.
            window.setTimeout(() => {
              zones.focus('inspector');
            });
          }}
        />
      )}
      <More count={others.length} />
      {hidden > 0 && <HiddenObjects count={hidden} />}
    </>
  );
}

/** How an object is called in a sentence. */
export const nameOf = (object: ModelObject | undefined): string =>
  (object && titleOf(object)) ?? '';
