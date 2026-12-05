import * as migration_20261205_152508_initial from './20261205_152508_initial';
import * as migration_20261205_161806_storage_fields from './20261205_161806_storage_fields';
import * as migration_20261205_164237_bilingual_content from './20261205_164237_bilingual_content';

export const migrations = [
  {
    up: migration_20261205_152508_initial.up,
    down: migration_20261205_152508_initial.down,
    name: '20261205_152508_initial',
  },
  {
    up: migration_20261205_161806_storage_fields.up,
    down: migration_20261205_161806_storage_fields.down,
    name: '20261205_161806_storage_fields',
  },
  {
    up: migration_20261205_164237_bilingual_content.up,
    down: migration_20261205_164237_bilingual_content.down,
    name: '20261205_164237_bilingual_content'
  },
];
