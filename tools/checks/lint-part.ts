import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ESLint, Linter } from 'eslint';
import tseslint from 'typescript-eslint';

interface Comment {
  readonly value: string;
  readonly loc: { readonly start: { readonly line: number; readonly column: number } };
}

// Checks one part of the repository for lint.ts, which sends the files and gets
// the results. It applies the settings of the repository, plus two rules that no
// comment in the code can switch off:
//   - "eslint-disable" needs a reason: // eslint-disable-next-line rule -- reason
//   - no other settings for ESLint inside a file: every comment that ESLint reads
//     as a setting must be of that one form

// Nobody waits for the results once the other side is gone.
process.once('disconnect', () => process.exit());

const [files] = (await once(process, 'message')) as [string[]];
const results = await new ESLint().lintFiles(files);
for (const result of results) {
  const complain = (line: number, column: number, message: string) => {
    result.messages.push({ ruleId: 'checks/lint', severity: 2, line, column, message });
    result.errorCount++;
  };
  for (const { line, column, ruleId, suppressions } of result.suppressedMessages) {
    const isExplained = suppressions.some(({ justification }) => justification.trim() !== '');
    if (!isExplained) complain(line, column, `${ruleId ?? 'a rule'} is disabled without a reason`);
  }
  const comments = settingsIn(result.filePath);
  if (!comments) complain(1, 1, 'settings for ESLint could not be looked up');
  for (const { value, loc } of comments ?? []) {
    if (!isAllowed(value)) {
      complain(loc.start.line, loc.start.column + 1, 'settings for ESLint in a file');
    }
  }
}
process.send?.(results, () => {
  process.disconnect();
});

/** The comments that ESLint itself takes for settings, found with its own search. */
function settingsIn(file: string): Comment[] | undefined {
  const linter = new Linter();
  linter.verify(
    readFileSync(file, 'utf8'),
    { files: ['**/*.*'], languageOptions: { parser: tseslint.parser } },
    path.basename(file),
  );
  // The types of ESLint leave this method out. Without a result, for example
  // because the file cannot be parsed, the check fails instead of saying nothing.
  const code = linter.getSourceCode() as unknown as
    { getInlineConfigNodes(): Comment[] } | undefined;
  return code?.getInlineConfigNodes();
}

/** Only "eslint-disable-line" and "-next-line", with a rule and with a reason. */
function isAllowed(comment: string): boolean {
  // ESLint, too, ends the setting at the first " -- ".
  const [setting = '', ...reason] = comment.split(/\s-{2,}\s/);
  return /^\s*eslint-disable-(next-)?line\s+[\w@]/.test(setting) && reason.join(' ').trim() !== '';
}
