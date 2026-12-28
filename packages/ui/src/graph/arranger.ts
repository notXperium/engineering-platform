// Runs ELK in a worker, with a limit for the time (AP10, rule 3 from trial 1).

import ELK from 'elkjs/lib/elk-api.js';
import type { ArrangedBox } from './arrange.ts';

/** After this long, arranging is given up (docs/design.md, section 9.11). */
export const LONGEST_MS = 5000;

export type Arranged =
  | { readonly kind: 'done'; readonly graph: ArrangedBox }
  /** It took too long. */
  | { readonly kind: 'stopped' }
  | { readonly kind: 'canceled' };

export interface Arranger {
  /** One at a time: a new one cancels the one before. */
  readonly arrange: (graph: ArrangedBox) => Promise<Arranged>;
  readonly cancel: () => void;
}

const newWorker = () =>
  new Worker(new URL('./arrange-worker.ts', import.meta.url), { type: 'module' });

export function createArranger(createWorker: () => Worker = newWorker): Arranger {
  /** Ends what is running. A worker cannot be asked to stop, so it goes away. */
  let stop: ((how: Arranged) => void) | undefined;
  const cancel = () => stop?.({ kind: 'canceled' });

  return {
    cancel,
    arrange: (graph) => {
      cancel();
      return new Promise<Arranged>((resolve, reject) => {
        const elk = new ELK({ workerFactory: createWorker });
        const finish = () => {
          stop = undefined;
          clearTimeout(timer);
          elk.terminateWorker();
        };
        stop = (how) => {
          finish();
          resolve(how);
        };
        const timer = setTimeout(() => stop?.({ kind: 'stopped' }), LONGEST_MS);
        elk.layout(graph).then(
          (done) => {
            finish();
            resolve({ kind: 'done', graph: done });
          },
          (cause: unknown) => {
            finish();
            reject(cause instanceof Error ? cause : new Error(String(cause)));
          },
        );
      });
    },
  };
}
