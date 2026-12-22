import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Section } from '../components/section.tsx';
import { useSectionMemory } from './memory.ts';

/** What the inspector tells a section about its place. */
export interface SectionPlace {
  /** "links", or the identifier of the contribution of a module. */
  readonly id: string;
  readonly title: string;
  /** Type of the object. */
  readonly type: string;
  /**
   * Links that a section shows itself do not stand below "Links" once more
   * (docs/design.md, 11.2). `side` is a name from "link-choices.ts".
   */
  readonly claim: (side: string) => () => void;
}

const PlaceContext = createContext<SectionPlace | undefined>(undefined);
export const SectionPlaceProvider = PlaceContext.Provider;

export function useSectionPlace(): SectionPlace {
  const place = useContext(PlaceContext);
  if (!place) throw new Error('This component is a section of the inspector');
  return place;
}

export function useClaim(side: string): void {
  const { claim } = useSectionPlace();
  useLayoutEffect(() => claim(side), [claim, side]);
}

export interface InspectorSectionProps {
  /** How many entries it has. Without it, the head shows no number and the section starts open. */
  readonly count?: number;
  /** At the right end of the head; it gets a way to open the section. */
  readonly action?: (open: () => void) => ReactElement;
  readonly children: ReactNode;
}

/**
 * A section of the inspector (11.2). This computer remembers for each type
 * whether it is open. Without content it starts closed, whatever was remembered.
 */
export function InspectorSection({ count, action, children }: InspectorSectionProps) {
  const { id, title, type } = useSectionPlace();
  const [remembered, remember] = useSectionMemory(type, id);
  const isEmpty = count === 0;
  // One that loses its last entry stays as it is while the user looks at it.
  const [isOpenNow, setIsOpenNow] = useState(!isEmpty && remembered !== false);
  const setOpen = (isOpen: boolean) => {
    setIsOpenNow(isOpen);
    remember(isOpen);
  };
  return (
    <Section
      title={title}
      {...(count !== undefined && { count })}
      open={isEmpty ? isOpenNow : (remembered ?? true)}
      onOpenChange={setOpen}
      action={action?.(() => {
        setOpen(true);
      })}
    >
      {children}
    </Section>
  );
}
