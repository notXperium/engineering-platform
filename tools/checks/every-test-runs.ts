import type { Reporter } from 'vitest/node';

/**
 * Makes a run fail if a test did not run, however it was switched off: by
 * "skip" under any name, by "todo", without a function, or while running.
 * Only "-t" on the command line may leave tests out.
 */
export const everyTestRuns: Reporter = {
  onTestRunEnd(modules) {
    const skipped = modules
      .flatMap((module) => [...module.children.allTests('skipped')])
      .filter((test) => !test.project.config.testNamePattern);
    if (skipped.length === 0) return;
    for (const test of skipped) {
      console.error(`did not run: ${test.module.relativeModuleId} > ${test.fullName}`);
    }
    process.exitCode = 1;
  },
};
