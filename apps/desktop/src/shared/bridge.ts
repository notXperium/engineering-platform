/** Name of the bridge object in the window. */
export const bridgeName = 'appBridge';

/** Name of the message, on its way to the main process and back to the window. */
export const servicePortMessage = 'service-port';

/** Name of the messages of the shell, in both directions (shell-messages.ts). */
export const shellMessage = 'shell';

/** All that the preload script gives the window. */
export interface AppBridge {
  /**
   * Asks for a new channel to the service. The port arrives as a message event
   * on the window whose data is `servicePortMessage`.
   */
  requestServicePort(): void;
  /** Sends one message of the shell to the main process, which checks it. */
  sendToShell(message: unknown): void;
  /** Sets the one receiver for messages of the shell. It checks them. */
  onShellMessage(receiver: (message: unknown) => void): void;
}
