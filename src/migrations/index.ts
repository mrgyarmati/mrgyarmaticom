import * as migration_20261114_103156_initial from './20261114_103156_initial';

export const migrations = [
  {
    up: migration_20261114_103156_initial.up,
    down: migration_20261114_103156_initial.down,
    name: '20261114_103156_initial'
  },
];
