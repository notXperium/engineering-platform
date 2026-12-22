import { componentTexts } from '@platform/texts';
import { keyOf, propsOf, titleOf, type ModelObject } from '@platform/core/model';
import type { IconName } from '../icons/icon-table.ts';
import { Icon, isIconName } from '../icons/icon.tsx';
import { Shortened } from './tooltip.tsx';

export interface ObjectRefProps {
  readonly object: ModelObject;
  /** With it, the title is a link: one click selects the object. */
  readonly onSelect?: () => void;
  /** A double click carries out "Open". */
  readonly onOpen?: () => void;
}

/** Every object looks like this in a row: icon of its type, key, title. */
export function ObjectRef({ object, onSelect, onOpen }: ObjectRefProps) {
  const key = keyOf(object);
  const title = titleOf(object) ?? '';
  const content = (
    <>
      <Icon name={objectIcon(object)} />
      {key !== undefined && <span className="key">{key}</span>}
      <Shortened text={title} className="objref__title" />
    </>
  );
  return onSelect ? (
    <button
      type="button"
      className="objref objref--link"
      data-object={object.id}
      onClick={onSelect}
      onDoubleClick={onOpen}
    >
      {content}
    </button>
  ) : (
    <span className="objref">{content}</span>
  );
}

/** Stands for objects of hidden modules: "2 hidden". */
export function HiddenObjects({ count }: { readonly count: number }) {
  return (
    <span className="objref objref--hidden">
      <Icon name="view" />
      {componentTexts.hidden(count)}
    </span>
  );
}

/** The icon of its type. An element that is nothing but software has one of its own. */
export function objectIcon(object: ModelObject): IconName {
  const { disciplines } = propsOf(object);
  const isSoftware =
    object.type === 'element' &&
    Array.isArray(disciplines) &&
    disciplines.length === 1 &&
    disciplines[0] === 'software';
  if (isSoftware) return 'software';
  return isIconName(object.type) ? object.type : 'element';
}
