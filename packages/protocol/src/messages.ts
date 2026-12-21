/** Rises with every incompatible change of the messages. */
export const PROTOCOL_VERSION = 1;

/** Points to a text in the text collection. The service never sends sentences. */
export interface TextRef {
  key: string;
  params?: Record<string, string | number>;
}

/** Error as a value. Same form as CommandError in 02-befehle.md, section 4. */
export interface ServiceError {
  code: 'invalid-input' | 'not-found' | 'constraint' | 'read-only' | 'conflict' | 'internal';
  message: TextRef;
}

export interface Request {
  v: typeof PROTOCOL_VERSION;
  kind: 'request';
  id: number;
  method: string;
  params: unknown;
}

export type Response =
  | { v: typeof PROTOCOL_VERSION; kind: 'response'; id: number; ok: true; result: unknown }
  | { v: typeof PROTOCOL_VERSION; kind: 'response'; id: number; ok: false; error: ServiceError };

export interface Event {
  v: typeof PROTOCOL_VERSION;
  kind: 'event';
  topic: string;
  payload: unknown;
}

export type Message = Request | Response | Event;

const errorCodes: ReadonlySet<unknown> = new Set<ServiceError['code']>([
  'invalid-input',
  'not-found',
  'constraint',
  'read-only',
  'conflict',
  'internal',
]);

/** Checks the envelope of a message, not what a method or topic carries in it. */
export function isMessage(value: unknown): value is Message {
  if (!isRecord(value) || value['v'] !== PROTOCOL_VERSION) return false;
  switch (value['kind']) {
    case 'request':
      return isId(value['id']) && typeof value['method'] === 'string' && 'params' in value;
    case 'response':
      if (!isId(value['id'])) return false;
      return value['ok'] === true
        ? 'result' in value
        : value['ok'] === false && isServiceError(value['error']);
    case 'event':
      return typeof value['topic'] === 'string' && 'payload' in value;
    default:
      return false;
  }
}

/** The id of a message, also of one that is otherwise malformed. */
export function messageId(value: unknown): number | undefined {
  return isRecord(value) && isId(value['id']) ? value['id'] : undefined;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isId(value: unknown): value is number {
  return Number.isSafeInteger(value);
}

function isServiceError(value: unknown): value is ServiceError {
  return (
    isRecord(value) &&
    errorCodes.has(value['code']) &&
    isRecord(value['message']) &&
    typeof value['message']['key'] === 'string'
  );
}
