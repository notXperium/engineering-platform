// The process that calculates and writes for the comparison (computer-speed.ts). It
// answers each request with the milliseconds that the work took, and ends when
// nobody can ask any more.

import { calculateOnce, write, type Asked } from './computer-speed.ts';

process.on('message', (asked: Asked) => {
  const answer = async () => process.send?.(asked === 'write' ? await write() : calculateOnce());
  answer().catch((cause: unknown) => {
    console.error(cause);
    process.exit(1);
  });
});
process.on('disconnect', () => {
  process.exit();
});
