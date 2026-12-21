import { readFileSync } from 'node:fs';
import { ESLint } from 'eslint';

// Runs ESLint on the working directory, plus two rules that no comment in the
// code can switch off:
//   - "eslint-disable" needs a reason: // eslint-disable-next-line rule -- reason
//   - no other settings for ESLint inside a file, in whatever way they are written
const settings = /(\/\*\s*|\/\/[^\S\n]*)eslint(-[\w-]+)?(?=\s|\*\/).*/g;
const allowedSetting = /eslint-disable-(next-)?line\s+\S.*\s-{2,}\s+\S/;
const eslint = new ESLint();
const results = await eslint.lintFiles(['.']);

for (const result of results) {
  const complain = (line: number, column: number, message: string) => {
    result.messages.push({ ruleId: 'checks/lint', severity: 2, line, column, message });
    result.errorCount++;
  };
  for (const { line, column, ruleId, suppressions } of result.suppressedMessages) {
    const isExplained = suppressions.some(({ justification }) => justification.trim() !== '');
    if (!isExplained) complain(line, column, `${ruleId ?? 'a rule'} is disabled without a reason`);
  }
  const code = readFileSync(result.filePath, 'utf8');
  for (const { 0: comment, index } of code.matchAll(settings)) {
    const before = code.slice(0, index).split('\n');
    if (!allowedSetting.test(comment)) {
      complain(before.length, (before.at(-1)?.length ?? 0) + 1, 'settings for ESLint in a file');
    }
  }
}

const formatter = await eslint.loadFormatter('stylish');
process.stdout.write(await formatter.format(results));
if (results.some(({ errorCount, warningCount }) => errorCount + warningCount > 0)) {
  process.exitCode = 1;
}
