/** What the main process tells the service together with each new port. */
export interface ConnectMessage {
  readonly appVersion: string;
}
