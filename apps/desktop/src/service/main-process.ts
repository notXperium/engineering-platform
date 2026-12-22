import type { FromService, SystemAnswer, SystemTask } from '../shared/connect-message.ts';

/** The way to what only the main process can do. */
export interface MainProcess {
  /** Rejects if the system did not do it. */
  ask(task: SystemTask): Promise<SystemAnswer>;
  /** Whatever the main process has answered goes in here. */
  answered(answer: SystemAnswer): void;
}

export function createMainProcess(send: (message: FromService) => void): MainProcess {
  const waiting = new Map<number, (answer: SystemAnswer) => void>();
  let nextId = 1;
  return {
    async ask(task) {
      const id = nextId++;
      const answer = await new Promise<SystemAnswer>((resolve) => {
        waiting.set(id, resolve);
        send({ kind: 'ask', id, task });
      });
      if (!answer.isDone) throw new Error(`The system refused: ${task.name}`);
      return answer;
    },
    answered(answer) {
      waiting.get(answer.id)?.(answer);
      waiting.delete(answer.id);
    },
  };
}
