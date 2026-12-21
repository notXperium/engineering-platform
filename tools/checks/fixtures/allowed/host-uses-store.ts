import { read } from '@platform/store';

export const lengthOf = (file: string): number => read(file).length;
