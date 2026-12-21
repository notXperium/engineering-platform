export function start(work: () => Promise<void>): void {
  void work();
}
