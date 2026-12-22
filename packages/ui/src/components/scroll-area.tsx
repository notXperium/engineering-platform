import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { tokens } from '../tokens/values.ts';
import { classes } from './classes.ts';

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  readonly children: ReactNode;
  /** For the area as a whole, which takes the room that its surroundings give it. */
  readonly className?: string;
  /** The element that scrolls, for whoever has to measure it or move it. */
  readonly viewportRef?: Ref<HTMLDivElement | null>;
}

interface Extent {
  /** Length of what can be seen, of the whole content, and how far it is scrolled. */
  readonly seen: number;
  readonly whole: number;
  readonly offset: number;
}

const nothing: Extent = { seen: 0, whole: 0, offset: 0 };
/** How long the bar stays after the last movement. */
const LINGER = tokens['motion.duration.slow'];

/** Where the grip lies on its track; undefined if there is nothing to scroll. */
export function thumbOf({
  seen,
  whole,
  offset,
}: Extent): { start: number; length: number } | undefined {
  if (seen <= 0 || whole <= seen) return undefined;
  const length = Math.min(
    seen,
    Math.max(tokens['size.scrollbar.thumb-min-length'], (seen * seen) / whole),
  );
  return { start: ((seen - length) * offset) / (whole - seen), length };
}

/**
 * A place whose content can be longer than itself. An ordinary element scrolls,
 * so wheel, keyboard and screen readers work as everywhere; only the bar of the
 * system is hidden and one with the approved look lies over it. All other
 * attributes go to the element that scrolls.
 */
export function ScrollArea({
  children,
  className,
  viewportRef,
  onScroll,
  ...rest
}: ScrollAreaProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const [extents, setExtents] = useState({ vertical: nothing, horizontal: nothing });
  const [isScrolling, setIsScrolling] = useState(false);
  const pause = useRef<number>(undefined);

  const measure = useCallback(() => {
    const element = viewport.current;
    if (!element) return;
    setExtents({
      vertical: {
        seen: element.clientHeight,
        whole: element.scrollHeight,
        offset: element.scrollTop,
      },
      horizontal: {
        seen: element.clientWidth,
        whole: element.scrollWidth,
        offset: element.scrollLeft,
      },
    });
  }, []);

  useEffect(() => {
    const element = viewport.current;
    if (!element) return undefined;
    const sizes = new ResizeObserver(measure);
    const observe = () => {
      sizes.disconnect();
      sizes.observe(element);
      for (const child of element.children) sizes.observe(child);
    };
    observe();
    const contents = new MutationObserver(() => {
      observe();
      measure();
    });
    contents.observe(element, { childList: true });
    return () => {
      sizes.disconnect();
      contents.disconnect();
    };
  }, [measure]);

  useEffect(
    () => () => {
      window.clearTimeout(pause.current);
    },
    [],
  );

  useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(
    viewportRef,
    () => viewport.current,
  );

  return (
    <div
      className={classes('scroll-area', className)}
      {...(isScrolling && { 'data-scrolling': '' })}
    >
      <div
        {...rest}
        ref={viewport}
        className="scroll-area__viewport"
        onScroll={(event) => {
          onScroll?.(event);
          measure();
          setIsScrolling(true);
          window.clearTimeout(pause.current);
          pause.current = window.setTimeout(() => {
            setIsScrolling(false);
          }, LINGER);
        }}
      >
        {children}
      </div>
      <Scrollbar
        direction="vertical"
        extent={extents.vertical}
        scrollTo={(top) => viewport.current?.scrollTo({ top })}
      />
      <Scrollbar
        direction="horizontal"
        extent={extents.horizontal}
        scrollTo={(left) => viewport.current?.scrollTo({ left })}
      />
    </div>
  );
}

interface ScrollbarProps {
  readonly direction: 'vertical' | 'horizontal';
  readonly extent: Extent;
  readonly scrollTo: (offset: number) => void;
}

function Scrollbar({ direction, extent, scrollTo }: ScrollbarProps) {
  /** Where on the screen the grip was taken, and how far the content was scrolled then. */
  const [grip, setGrip] = useState<{ readonly at: number; readonly offset: number }>();
  const thumb = thumbOf(extent);
  if (!thumb) return null;

  const isVertical = direction === 'vertical';
  const at = (event: PointerEvent) => (isVertical ? event.clientY : event.clientX);
  /** How far the content moves when the grip moves by one pixel. */
  const ratio = (extent.whole - extent.seen) / (extent.seen - thumb.length);

  return (
    // The keyboard and screen readers use the element that scrolls.
    <div
      className={`scrollbar scrollbar--${direction}`}
      aria-hidden="true"
      {...(grip && { 'data-dragging': '' })}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        // Neither takes the focus away nor selects text.
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        const box = event.currentTarget.getBoundingClientRect();
        const place = at(event) - (isVertical ? box.top : box.left);
        const isOnThumb = place >= thumb.start && place <= thumb.start + thumb.length;
        // Next to the grip, it comes to the pointer.
        const offset = isOnThumb ? extent.offset : (place - thumb.length / 2) * ratio;
        if (!isOnThumb) scrollTo(offset);
        setGrip({ at: at(event), offset });
      }}
      onPointerMove={(event) => {
        if (grip) scrollTo(grip.offset + (at(event) - grip.at) * ratio);
      }}
      onPointerUp={() => {
        setGrip(undefined);
      }}
      onLostPointerCapture={() => {
        setGrip(undefined);
      }}
    >
      <div
        className="scrollbar__thumb"
        style={
          isVertical
            ? { top: thumb.start, height: thumb.length }
            : { left: thumb.start, width: thumb.length }
        }
      />
    </div>
  );
}
