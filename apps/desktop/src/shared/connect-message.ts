// What the main process and the service say to each other. The calls of the
// window never come along here; they have a channel of their own.

/** From the main process to the service. */
export type ToService =
  | ConnectMessage
  /** The window has come to the front. */
  | { readonly kind: 'focus' }
  /** The application is about to end: write everything and close the projects. */
  | { readonly kind: 'finish'; readonly id: number }
  | SystemAnswer;

/** What the main process tells the service together with each new port. */
export interface ConnectMessage {
  readonly kind: 'connect';
  readonly appVersion: string;
  /** Where the projects of this computer are. */
  readonly dataFolder: string;
}

/** What only the main process can do. The paths come from the store, never from the window. */
export type SystemTask =
  | { readonly name: 'trash'; readonly path: string }
  | { readonly name: 'reveal'; readonly path: string }
  /** Asks the user where a file goes. The answer has no path if he has cancelled. */
  | { readonly name: 'choose-place'; readonly fileName: string };

export interface SystemAnswer {
  readonly kind: 'answer';
  readonly id: number;
  readonly isDone: boolean;
  readonly path?: string;
}

/** From the service to the main process. */
export type FromService =
  | { readonly kind: 'ask'; readonly id: number; readonly task: SystemTask }
  /** The answer to "finish". false: something could not be written, and its project stays open. */
  | { readonly kind: 'finished'; readonly id: number; readonly isSaved: boolean };
