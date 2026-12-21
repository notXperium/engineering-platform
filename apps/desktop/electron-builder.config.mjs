import { appName } from '@platform/texts';

const machineName = appName.toLowerCase();

/**
 * Packaging of the application, see docs/testversionen.md.
 * @type {import('electron-builder').Configuration}
 */
export default {
  appId: `com.example.${machineName}`,
  productName: appName,
  // Names of the folder for the data of the user and of the installation.
  extraMetadata: { name: machineName, productName: appName },
  directories: { output: 'dist', buildResources: 'resources' },
  // Everything the application needs is bundled into "out".
  files: ['out/**', 'package.json', '!**/node_modules/**'],
  extraResources: [{ from: 'dist/THIRD-PARTY-NOTICES.txt', to: 'THIRD-PARTY-NOTICES.txt' }],
  artifactName: `${appName}-\${version}-\${os}-\${arch}.\${ext}`,
  asar: true,
  npmRebuild: false,
  publish: null,
  electronFuses: {
    runAsNode: false,
    enableNodeOptionsEnvironmentVariable: false,
    // Playwright needs this one. "package:test" turns it on; nothing else differs.
    enableNodeCliInspectArguments: false,
    enableEmbeddedAsarIntegrityValidation: true,
    onlyLoadAppFromAsar: true,
    grantFileProtocolExtraPrivileges: false,
  },
  mac: {
    target: [{ target: 'zip', arch: ['arm64'] }],
    // Ad-hoc signature. Without this line there is none, and the application
    // does not start on a Mac with an Apple chip.
    identity: '-',
    hardenedRuntime: false,
    gatekeeperAssess: false,
    notarize: false,
  },
  // On Windows and Linux the program has the plain name, on a Mac the real one.
  win: { executableName: machineName, target: [{ target: 'nsis', arch: ['x64'] }] },
  nsis: { oneClick: true, perMachine: false },
  linux: { executableName: machineName, target: ['dir'], category: 'Development' },
};
