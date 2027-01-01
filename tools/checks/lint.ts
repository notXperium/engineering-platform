import { fork } from 'node:child_process';
import { totalmem } from 'node:os';
import path from 'node:path';
import { ESLint } from 'eslint';
import { filesToLint, inParts } from './lint-parts.ts';

// Runs ESLint on the working directory, with the two additional rules of
// lint-part.ts. It runs in several processes, each for one part of the files: in
// a single one the memory grows with the repository, and in January 2027 it went
// beyond what Node allows itself on the Mac at GitHub.

/** In MB: the same everywhere, so that a part too large for that Mac fails here too. */
const memoryOfOnePart = 2048;
/** The other steps of "pnpm check" run at the same time. The Mac at GitHub has 7 GB. */
const partsAtOnce = totalmem() > 8 * 1024 ** 3 ? 2 : 1;

const files = await filesToLint(process.cwd());
const waiting = inParts(files);
const results = new Map<string, ESLint.LintResult>();
await Promise.all(Array.from({ length: partsAtOnce }, checkWaitingParts));

const formatter = await new ESLint().loadFormatter('stylish');
const inOrder = files.map((file) => {
  const result = results.get(file);
  if (!result) throw new Error(`${file} was not checked`);
  return result;
});
process.stdout.write(await formatter.format(inOrder));
if (inOrder.some(({ errorCount, warningCount }) => errorCount + warningCount > 0)) {
  process.exitCode = 1;
}

async function checkWaitingParts(): Promise<void> {
  for (let part = waiting.shift(); part; part = waiting.shift()) {
    for (const result of await checkPart(part)) results.set(result.filePath, result);
  }
}

function checkPart(part: readonly string[]): Promise<ESLint.LintResult[]> {
  return new Promise((resolve, reject) => {
    const child = fork(path.join(import.meta.dirname, 'lint-part.ts'), {
      execArgv: [`--max-old-space-size=${memoryOfOnePart.toString()}`],
      // The types are read once, as at GitHub, and not kept ready for changes.
      env: { ...process.env, TSESTREE_SINGLE_RUN: 'true' },
    });
    let answer: ESLint.LintResult[] | undefined;
    child.once('message', (message) => {
      answer = message as unknown as ESLint.LintResult[];
    });
    child.once('error', reject);
    child.once('close', (code, signal) => {
      if (answer && code === 0) resolve(answer);
      else reject(new Error(`a part of the style check ended early (${String(code ?? signal)})`));
    });
    child.send(part);
  });
}
