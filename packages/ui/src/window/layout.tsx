import { frameTexts } from '@platform/texts';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  Group,
  Panel,
  Separator,
  usePanelRef,
  type PanelImperativeHandle,
} from 'react-resizable-panels';
import { classes } from '../components/classes.ts';
import { useFrame, useSession } from '../state/context.ts';
import { tokens } from '../tokens/values.ts';
import { Inspector } from './inspector.tsx';
import { Navigation } from './navigation.tsx';
import { Review } from './review.tsx';
import { Workspace } from './workspace.tsx';

/** Section 7.8 of docs/design.md */
const KEY_STEP = tokens['space.4'];

const review = {
  closed: tokens['size.review.collapsed-height'],
  min: tokens['size.review.min-height'],
  usual: tokens['size.review.default-height'],
};
const inspector = {
  min: tokens['size.inspector.min-width'],
  max: tokens['size.inspector.max-width'],
  usual: tokens['size.inspector.width'],
};

/**
 * The zones below the top bar while a project is open. The navigation has a
 * fixed width. When room gets scarce, the workspace gives way first, then the
 * inspector (docs/design.md, 2.1).
 */
export function Layout() {
  const session = useSession();
  const isInspectorOpen = useFrame((frame) => frame.inspector);
  const isReviewOpen = useFrame((frame) => frame.review);
  const { inspectorWidth, reviewHeight } = session.frame.getState();
  const inspectorPanel = usePanelRef();
  const reviewPanel = usePanelRef();
  const { ref: column, limit } = useReviewLimit();

  const side = useSwitchedPanel(
    inspectorPanel,
    isInspectorOpen,
    0,
    () => session.frame.getState().inspectorWidth,
  );
  const bottom = useSwitchedPanel(
    reviewPanel,
    isReviewOpen,
    review.closed,
    () => session.frame.getState().reviewHeight,
  );

  return (
    <div className="layout">
      <Navigation />
      <Group
        className="layout__main"
        orientation="horizontal"
        resizeTargetMinimumSize={{
          coarse: tokens['size.handle.width'],
          fine: tokens['size.handle.width'],
        }}
        data-switching={side.isSwitching ? '' : undefined}
        onLayoutChanged={(_layout, { isUserInteraction }) => {
          const width = inspectorPanel.current?.getSize().inPixels;
          if (isUserInteraction && width) {
            session.frame.setState({ inspectorWidth: Math.round(width) });
          }
        }}
      >
        <Panel id="middle" minSize={tokens['size.workspace.min-width']}>
          <div className="layout__column" ref={column}>
            <Group
              orientation="vertical"
              resizeTargetMinimumSize={{
                coarse: tokens['size.handle.width'],
                fine: tokens['size.handle.width'],
              }}
              data-switching={bottom.isSwitching ? '' : undefined}
              onLayoutChanged={(_layout, { isUserInteraction }) => {
                const height = reviewPanel.current?.getSize().inPixels;
                if (isUserInteraction && height) {
                  session.frame.setState({ reviewHeight: Math.round(height) });
                }
              }}
            >
              <Panel id="workspace">
                <Workspace />
              </Panel>
              <Edge
                label={frameTexts.resizeReview}
                direction="vertical"
                panel={reviewPanel}
                usual={review.usual}
                isOn={isReviewOpen}
                onResize={(size) => {
                  session.frame.setState({ reviewHeight: size });
                }}
              />
              <Panel
                id="review"
                panelRef={reviewPanel}
                defaultSize={isReviewOpen ? reviewHeight : review.closed}
                minSize={isReviewOpen ? review.min : review.closed}
                maxSize={isReviewOpen ? limit : review.closed}
                groupResizeBehavior="preserve-pixel-size"
              >
                <Review />
              </Panel>
            </Group>
          </div>
        </Panel>
        <Edge
          label={frameTexts.resizeInspector}
          direction="horizontal"
          panel={inspectorPanel}
          usual={inspector.usual}
          isOn={isInspectorOpen}
          onResize={(size) => {
            session.frame.setState({ inspectorWidth: size });
          }}
        />
        <Panel
          id="inspector"
          panelRef={inspectorPanel}
          defaultSize={isInspectorOpen ? inspectorWidth : 0}
          minSize={isInspectorOpen ? inspector.min : 0}
          maxSize={isInspectorOpen ? inspector.max : 0}
          groupResizeBehavior="preserve-pixel-size"
        >
          {(isInspectorOpen || side.isSwitching) && <Inspector />}
        </Panel>
      </Group>
    </div>
  );
}

interface EdgeProps {
  readonly label: string;
  readonly direction: 'horizontal' | 'vertical';
  /** The panel to the right or below. */
  readonly panel: React.RefObject<PanelImperativeHandle | null>;
  /** Where a double click brings it. */
  readonly usual: number;
  readonly isOn: boolean;
  readonly onResize: (size: number) => void;
}

/** The line between two zones, which can be taken with the pointer and with the arrow keys. */
function Edge({ label, direction, panel, usual, isOn, onResize }: EdgeProps) {
  /** What was asked for since the last frame; the panel gets there only with the next one. */
  const wanted = useRef<number>(undefined);
  const resize = (size: number) => {
    wanted.current = size;
    panel.current?.resize(size);
    window.requestAnimationFrame(() => {
      wanted.current = undefined;
      // The panel knows its limits.
      const now = panel.current?.getSize().inPixels;
      if (now !== undefined) onResize(Math.round(now));
    });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const steps: Readonly<Record<string, number>> =
      direction === 'horizontal' ? { ArrowLeft: 1, ArrowRight: -1 } : { ArrowUp: 1, ArrowDown: -1 };
    const step = steps[event.key];
    const now = wanted.current ?? panel.current?.getSize().inPixels;
    if (step === undefined || now === undefined) return;
    // The library would move it by a share of the window.
    event.preventDefault();
    event.stopPropagation();
    resize(now + step * KEY_STEP);
  };
  return (
    <Separator
      className={classes('edge', `edge--${direction}`, !isOn && 'edge--off')}
      aria-label={label}
      disabled={!isOn}
      disableDoubleClick
      onKeyDownCapture={onKeyDown}
      onDoubleClick={() => {
        resize(usual);
      }}
    />
  );
}

/**
 * Brings a panel to its size when it is switched on or off, and says for how
 * long that takes. Its limits change in the same step, so the user can never
 * close it by pulling.
 */
function useSwitchedPanel(
  panel: React.RefObject<PanelImperativeHandle | null>,
  isOpen: boolean,
  closedSize: number,
  openSize: () => number,
) {
  const [settled, setSettled] = useState(isOpen);
  const wanted = useRef(openSize);
  useEffect(() => {
    wanted.current = openSize;
  });
  useEffect(() => {
    if (settled === isOpen) return undefined;
    // The library takes over the new limits first, in the next frame.
    const frame = window.requestAnimationFrame(() => {
      panel.current?.resize(isOpen ? wanted.current() : closedSize);
    });
    const timer = window.setTimeout(() => {
      setSettled(isOpen);
    }, tokens['motion.duration.slow']);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [panel, isOpen, settled, closedSize]);
  return { isSwitching: settled !== isOpen };
}

/** Half of the height below the tabs (docs/design.md, 2.1, rule 3). */
function useReviewLimit() {
  const [limit, setLimit] = useState<number>();
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!element) return undefined;
    const sizes = new ResizeObserver(() => {
      const half = Math.floor((element.clientHeight - tokens['size.tab.height']) / 2);
      setLimit(Math.max(half, review.min));
    });
    sizes.observe(element);
    return () => {
      sizes.disconnect();
    };
  }, [element]);
  // Until it is measured, there is no limit.
  return { ref: setElement, limit: limit ?? '100%' };
}
