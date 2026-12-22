import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/** One package that ends up in the application. */
export interface ShippedPackage {
  readonly name: string;
  readonly version: string;
  readonly license: string;
  readonly folder: string;
}

/** Lines a licence asks for beyond its text (07-pakete.md, section 6). */
const requiredLines: Readonly<Record<string, string>> = {
  '@carbon/icons': 'Carbon Icons, Copyright IBM Corp., Apache-2.0',
  elkjs: 'Source: https://github.com/kieler/elkjs',
};

/**
 * Licence texts for packages that bring none, unchanged from their repository,
 * by the name of the package. A text that the package brings itself goes first,
 * and then its entry in here has to go.
 */
export const textsFromElsewhere: Readonly<Record<string, string>> = {
  'react-compiler-runtime': 'resources/licences/react-compiler-runtime.txt',
};

const desktop = path.resolve(import.meta.dirname, '..');

/**
 * What apps/desktop and the packages of the application name as "dependencies",
 * plus Electron. An import rule sees to it that nothing else is shipped.
 */
export function shippedPackages(folder: string = desktop): ShippedPackage[] {
  const output = execFileSync(
    'pnpm --filter "@platform/desktop..." licenses list --prod --json',
    // The shell finds "pnpm.cmd" on Windows. The command is a constant.
    { cwd: folder, encoding: 'utf8', shell: true },
  );
  const byLicense = JSON.parse(output) as Record<
    string,
    { name: string; versions: string[]; paths: string[] }[]
  >;
  const packages = Object.entries(byLicense).flatMap(([license, entries]) =>
    entries.flatMap(({ name, versions, paths }) =>
      versions.map((version, index) => ({ name, version, license, folder: paths[index] ?? '' })),
    ),
  );
  const electron = path.join(folder, 'node_modules/electron');
  const { version } = JSON.parse(readFileSync(path.join(electron, 'package.json'), 'utf8')) as {
    version: string;
  };
  packages.push({ name: 'electron', version, license: 'MIT', folder: electron });
  return packages.sort((a, b) => (a.name < b.name ? -1 : 1));
}

/** The file with the licence text that a package brings itself. */
export function ownText({ folder }: ShippedPackage): string | undefined {
  const name = readdirSync(folder).find((entry) => /^licen[cs]e(\.|$)/i.test(entry));
  return name === undefined ? undefined : path.join(folder, name);
}

/** The text of the list. Throws if there is no licence text for a package. */
export function renderNotices(
  packages: readonly ShippedPackage[],
  elsewhere: Readonly<Record<string, string>> = textsFromElsewhere,
): string {
  const sections = packages.map((shipped) => {
    const other = elsewhere[shipped.name];
    const file = ownText(shipped) ?? (other === undefined ? undefined : path.join(desktop, other));
    if (!file) throw new Error(`${shipped.name} has no licence text in ${shipped.folder}`);
    const text = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
    const required = requiredLines[shipped.name];
    return [
      `${shipped.name} ${shipped.version} (${shipped.license})`,
      ...(required ? [required] : []),
      '',
      text.trim(),
    ].join('\n');
  });
  const introduction =
    'Third-party notices\n\nThis application contains the packages below. The licences of Chromium\nand Node.js are in the file LICENSES.chromium.html of this application.';
  return `${[introduction, ...sections].join(`\n\n${'='.repeat(72)}\n\n`)}\n`;
}

if (import.meta.main) {
  const file = path.join(desktop, 'dist/THIRD-PARTY-NOTICES.txt');
  mkdirSync(path.dirname(file), { recursive: true });
  const packages = shippedPackages();
  writeFileSync(file, renderNotices(packages));
  console.log(`${String(packages.length)} packages listed in ${file}`);
}
