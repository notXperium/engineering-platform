import { isRecord } from './messages.ts';

export interface OsInfo {
  /** Name as Node reports it: "darwin", "win32", "linux". */
  platform: string;
  /** Version of the operating system. */
  version: string;
  /** Processor architecture: "arm64", "x64". */
  arch: string;
}

export interface AppInfo {
  appVersion: string;
  formatVersion: number;
  protocolVersion: number;
  os: OsInfo;
}

/** Input and result of every method. */
export interface MethodMap {
  'app.info': { params: null; result: AppInfo };
}

export type Method = keyof MethodMap;

interface MethodRules<M extends Method> {
  isParams(value: unknown): value is MethodMap[M]['params'];
  isResult(value: unknown): value is MethodMap[M]['result'];
}

/** The checks for every method. Both ends use them. */
export const methods: { readonly [M in Method]: MethodRules<M> } = {
  'app.info': {
    isParams: (value) => value === null,
    isResult: isAppInfo,
  },
};

export function isMethod(name: string): name is Method {
  return Object.hasOwn(methods, name);
}

function isAppInfo(value: unknown): value is AppInfo {
  return (
    isRecord(value) &&
    typeof value['appVersion'] === 'string' &&
    typeof value['formatVersion'] === 'number' &&
    typeof value['protocolVersion'] === 'number' &&
    isRecord(value['os']) &&
    typeof value['os']['platform'] === 'string' &&
    typeof value['os']['version'] === 'string' &&
    typeof value['os']['arch'] === 'string'
  );
}
