// A service with files of the user, as the tests through the protocol use it.
// Which service it is, the test says: this package cannot know it.

import type { Channel } from '@platform/protocol';
import { createChannelPair } from './channel-pair.ts';
import type { FilesComputer } from './files-computer.ts';
import type { FilesServicePlace } from './service-files-contract.ts';
import type { SourceFile } from './stand-in-files.ts';
import type { StandInProject } from './stand-in-projects.ts';

/** A folder is chosen as a whole, and a single file by itself. */
const topsOf = (files: readonly SourceFile[]): readonly string[] => [
  ...new Set(files.map(({ name }) => name.split('/')[0] ?? '')),
];

/** What the service and its window are at this computer. Several can be there, one after another. */
export async function openFilesPlace(
  computer: FilesComputer,
  project: (StandInProject & { readonly folder: string }) | undefined,
  service: { serve(channel: Channel): void },
): Promise<FilesServicePlace> {
  const { outside } = computer.place;
  const prepare = async (files: readonly SourceFile[]): Promise<readonly string[]> => {
    // Each time from another folder, as if nothing else lay there.
    const folder = `choice-${String(computer.nextChoice())}`;
    for (const { name, content } of files) await outside.write(`${folder}/${name}`, content);
    // They have lain there for a while.
    await computer.place.settle();
    return topsOf(files).map((top) => outside.locate(`${folder}/${top}`));
  };
  return Promise.resolve({
    connect: () => {
      const { client, service: end } = createChannelPair();
      service.serve(end);
      return client;
    },
    inside: computer.handsInProject(project?.folder ?? 'nowhere'),
    choose: async (files) => {
      computer.choose(await prepare(files));
    },
    drop: async (files) => computer.drop(await prepare(files)),
    settle: () => computer.place.settle(),
    // Nobody is told before some time has passed.
    saveUnnoticed: (path, content) =>
      computer.handsInProject(project?.folder ?? 'nowhere').write(path, content),
    system: computer,
  });
}
