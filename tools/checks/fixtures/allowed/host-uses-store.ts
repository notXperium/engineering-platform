import { dataFolder } from '@platform/store';

export const placeOnLinux = dataFolder({ platform: 'linux', env: {}, home: '/home/user' }, 'x');
