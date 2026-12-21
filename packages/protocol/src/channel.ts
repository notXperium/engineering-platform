/**
 * One end of a two-way connection between the user interface and the service.
 *
 * The protocol does not know what carries the messages. In the application it
 * is a MessagePort, in tests a pair inside one process.
 */
export interface Channel {
  /** Sends a plain JSON value to the other end. */
  send(message: unknown): void;
  /** Sets the one receiver. Messages that arrived earlier are delivered first. */
  onMessage(receiver: (message: unknown) => void): void;
  /** Called once when the other end is gone. */
  onClose(listener: () => void): void;
}
