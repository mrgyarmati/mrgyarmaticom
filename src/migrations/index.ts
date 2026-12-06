import * as migration_20261205_152508_initial from './20261205_152508_initial'
import * as migration_20261205_161806_storage_fields from './20261205_161806_storage_fields'
import * as migration_20261205_164237_bilingual_content from './20261205_164237_bilingual_content'
import * as migration_20261206_120739_localized_author_name from './20261206_120739_localized_author_name'
import * as migration_20261206_132224_subscriber_consent from './20261206_132224_subscriber_consent'
import * as migration_20261206_140011_newsletter_sending from './20261206_140011_newsletter_sending'
import * as migration_20261206_182020_double_opt_in from './20261206_182020_double_opt_in'
import * as migration_20261206_195739_localized_slugs_tags from './20261206_195739_localized_slugs_tags'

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
    name: '20261205_164237_bilingual_content',
  },
  {
    up: migration_20261206_120739_localized_author_name.up,
    down: migration_20261206_120739_localized_author_name.down,
    name: '20261206_120739_localized_author_name',
  },
  {
    up: migration_20261206_132224_subscriber_consent.up,
    down: migration_20261206_132224_subscriber_consent.down,
    name: '20261206_132224_subscriber_consent',
  },
  {
    up: migration_20261206_140011_newsletter_sending.up,
    down: migration_20261206_140011_newsletter_sending.down,
    name: '20261206_140011_newsletter_sending',
  },
  {
    up: migration_20261206_182020_double_opt_in.up,
    down: migration_20261206_182020_double_opt_in.down,
    name: '20261206_182020_double_opt_in',
  },
  {
    up: migration_20261206_195739_localized_slugs_tags.up,
    down: migration_20261206_195739_localized_slugs_tags.down,
    name: '20261206_195739_localized_slugs_tags',
  },
]
