/** Name of the bridge object in the window. */
export const bridgeName = 'appBridge';

/** Name of the message, on its way to the main process and back to the window. */
export const servicePortMessage = 'service-port';

/** The only thing the preload script gives the window. */
export interface AppBridge {
  /**
   * Asks for a new channel to the service. The port arrives as a message event
   * on the window whose data is `servicePortMessage`.
   */
  requestServicePort(): void;
}
