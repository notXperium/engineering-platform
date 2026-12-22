import { keyOf, type Finding, type GraphReader } from '@platform/core/model';
import {
  actionTexts,
  frameTexts,
  revealFileTexts,
  reviewTexts,
  severityTexts,
} from '@platform/texts';
import { IconButton, LinkButton } from '../components/button.tsx';
import { classes } from '../components/classes.ts';
import { HiddenObjects, ObjectRef } from '../components/object-ref.tsx';
import { ScrollArea } from '../components/scroll-area.tsx';
import { Status, type Tone } from '../components/status.tsx';
import { Shortened } from '../components/tooltip.tsx';
import { shortcutText } from '../actions/shortcuts.ts';
import { ObjectMenu } from '../context-menu/object-menu.tsx';
import type { IconName } from '../icons/icon-table.ts';
import { objectContext, refText } from '../messages/message-text.ts';
import {
  useActionState,
  useApp,
  useFindings,
  useFrame,
  useSelection,
  useSession,
  useSessionState,
  useVisibleModel,
} from '../state/context.ts';
import { useRoving } from './roving.ts';
import { zone } from './zones.ts';

type Severity = Finding['severity'];

/** The worst one first. */
const severities: readonly Severity[] = ['problem', 'warning', 'info'];
const looks: Readonly<Record<Severity, { readonly tone: Tone; readonly icon: IconName }>> = {
  problem: { tone: 'negative', icon: 'problem' },
  warning: { tone: 'attention', icon: 'warning' },
  info: { tone: 'neutral', icon: 'info' },
};

/** The bar with everything about the project that wants a look (docs/design.md, 12). */
export function Review() {
  const app = useApp();
  const isOpen = useFrame((frame) => frame.review);
  const findings = useFindings();
  const [shortcut = ''] = useActionState('view.review').shortcuts;
  const toggle = () => app.actions.run('view.review');

  return (
    <section
      className="review focus-inside"
      aria-label={frameTexts.review}
      tabIndex={-1}
      {...zone('review', !isOpen)}
    >
      {/* The arrow does the same for the keyboard. */}
      <div className="review__head" onClick={toggle}>
        <h2 className="review__title">{frameTexts.review}</h2>
        {findings && <Counts findings={findings} />}
        <IconButton
          className="review__toggle"
          icon={isOpen ? 'chevron-down' : 'chevron-up'}
          label={isOpen ? frameTexts.hideList : frameTexts.showList}
          shortcut={shortcutText(shortcut, app.system)}
          aria-expanded={isOpen}
          onClick={(event) => {
            event.stopPropagation();
            toggle();
          }}
        />
      </div>
      {isOpen && findings && findings.length > 0 && <FindingList findings={findings} />}
    </section>
  );
}

function Counts({ findings }: { readonly findings: readonly Finding[] }) {
  if (findings.length === 0) {
    return <Status tone="positive" icon="ok" word={reviewTexts.nothing} />;
  }
  return severities.map((severity) => {
    const count = findings.filter((finding) => finding.severity === severity).length;
    return (
      count > 0 && (
        <Status key={severity} {...looks[severity]} word={reviewTexts.count(severity, count)} />
      )
    );
  });
}

/** The worst level first, then by key. */
export function sortedFindings(
  findings: readonly Finding[],
  graph: GraphReader,
): readonly Finding[] {
  const nameOf = ({ objects: [first], source }: Finding) => {
    const object = first === undefined ? undefined : graph.object(first);
    return (object && keyOf(object)) ?? source?.file ?? '';
  };
  const order = new Intl.Collator('en', { numeric: true });
  return findings.toSorted(
    (a, b) =>
      severities.indexOf(a.severity) - severities.indexOf(b.severity) ||
      order.compare(nameOf(a), nameOf(b)) ||
      (a.source?.line ?? 0) - (b.source?.line ?? 0),
  );
}

function FindingList({ findings }: { readonly findings: readonly Finding[] }) {
  const all = useSessionState((state) => state.graph);
  const sorted = sortedFindings(findings, all);
  const ids = sorted.map((_finding, index) => String(index));
  const roving = useRoving(ids, undefined, 'column');
  return (
    <ObjectMenu kind="panel" isObject={(target) => target.closest('[data-objects]') !== null}>
      <ScrollArea className="review__list" tabIndex={-1} data-zone-start="">
        <div
          className="review__rows"
          role="list"
          aria-label={frameTexts.review}
          onKeyDown={roving.onKeyDown}
        >
          {sorted.map((finding, index) => (
            <FindingRow key={index} finding={finding} entry={roving.entry(String(index))} />
          ))}
        </div>
      </ScrollArea>
    </ObjectMenu>
  );
}

interface FindingRowProps {
  readonly finding: Finding;
  readonly entry: ReturnType<ReturnType<typeof useRoving>['entry']>;
}

function FindingRow({ finding, entry }: FindingRowProps) {
  const { severity, objects, source, message } = finding;
  const app = useApp();
  const session = useSession();
  const { isObjectVisible } = useVisibleModel();
  const graph = useSessionState((state) => state.graph);
  const selection = useSelection();
  const restore = useActionState('project.restore-backup');

  const [first] = objects;
  const object = first === undefined ? undefined : graph.object(first);
  const visible = objects.filter(isObjectVisible);
  const isShown = visible.length > 0 && visible.every((id) => selection.includes(id));
  const text = refText(message, objectContext(graph, first));

  const show =
    visible.length > 0
      ? () => {
          app.show(visible);
        }
      : undefined;
  const reveal = source && {
    label: revealFileTexts[app.system],
    run: () => {
      app.client
        .call('projects.reveal', { projectId: session.projectId, file: source.file })
        .then((answer) => {
          if (!answer.ok) app.messages.refused(answer.error);
        }, app.messages.unexpected);
    },
  };
  const action =
    message.key === 'finding.root-replaced'
      ? {
          label: actionTexts['project.restore-backup'],
          disabled: !restore.enabled,
          run: () => {
            app.actions.run(restore.id);
          },
        }
      : (reveal ?? (show && { label: reviewTexts.show, run: show }));

  return (
    <div
      role="listitem"
      className={classes('finding focus-inside', isShown && 'finding--selected')}
      {...entry}
      {...(visible.length > 0 && {
        'data-objects': '',
        onContextMenu: () => {
          if (!isShown) session.select(visible);
        },
      })}
      onClick={show}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' || event.target !== event.currentTarget) return;
        event.preventDefault();
        // The action at the end of the row, if it is on; otherwise it shows the object.
        const isOff = action && 'disabled' in action && action.disabled;
        (isOff ? show : action?.run)?.();
      }}
    >
      <Status {...looks[severity]} word={severityTexts[severity]} />
      <span className="finding__ref">
        {source && <span className="key shortened">{source.file}</span>}
        {!source &&
          object &&
          (visible.length > 0 ? (
            <ObjectRef object={object} />
          ) : (
            <HiddenObjects count={objects.length} />
          ))}
      </span>
      <Shortened className="finding__text" text={text} />
      {action && (
        <LinkButton
          strong
          label={action.label}
          // The row is the stop for the keyboard; Enter does the same.
          tabIndex={-1}
          disabled={'disabled' in action && action.disabled}
          onClick={(event) => {
            event.stopPropagation();
            action.run();
          }}
        />
      )}
    </div>
  );
}
