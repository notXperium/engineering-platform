import { readFileSync } from 'node:fs';
import { ESLint } from 'eslint';

// Runs ESLint on the working directory, plus two rules that no comment in the
// code can switch off:
//   - "eslint-disable" needs a reason: // eslint-disable-next-line rule -- reason
//   - no other settings for ESLint inside a file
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
  readFileSync(result.filePath, 'utf8')
    .split('\n')
    .forEach((text, index) => {
      if (/\/\*\s*eslint\s/.test(text)) complain(index + 1, 1, 'settings for ESLint in a file');
    });
}

const formatter = await eslint.loadFormatter('stylish');
process.stdout.write(await formatter.format(results));
if (results.some(({ errorCount, warningCount }) => errorCount + warningCount > 0)) {
  process.exitCode = 1;
}
