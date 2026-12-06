import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Site settings → author name becomes per-language (Hungarian puts the family name first).
// The generated version would have dropped the stored name and failed on the existing row,
// so the value is carried over by hand: English keeps it, Hungarian gets the reversed order.

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "site_settings_locales" ADD COLUMN "author_name" varchar;

  INSERT INTO "site_settings_locales" ("_locale", "_parent_id")
  SELECT l.code::"_locales", s.id
  FROM "site_settings" s
  CROSS JOIN (VALUES ('hu'), ('en')) AS l(code)
  WHERE NOT EXISTS (
    SELECT 1 FROM "site_settings_locales" x
    WHERE x."_parent_id" = s.id AND x."_locale" = l.code::"_locales"
  );

  UPDATE "site_settings_locales" x
  SET "author_name" = CASE
    WHEN x."_locale" = 'hu' AND s."author_name" = 'Peter Gyarmati' THEN 'Gyarmati Péter'
    ELSE s."author_name"
  END
  FROM "site_settings" s
  WHERE x."_parent_id" = s.id;

  ALTER TABLE "site_settings_locales" ALTER COLUMN "author_name" SET NOT NULL;
  ALTER TABLE "site_settings" DROP COLUMN "author_name";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "site_settings" ADD COLUMN "author_name" varchar DEFAULT 'Peter Gyarmati';

  UPDATE "site_settings" s
  SET "author_name" = x."author_name"
  FROM "site_settings_locales" x
  WHERE x."_parent_id" = s.id AND x."_locale" = 'en' AND x."author_name" IS NOT NULL;

  UPDATE "site_settings" SET "author_name" = 'Peter Gyarmati' WHERE "author_name" IS NULL;
  ALTER TABLE "site_settings" ALTER COLUMN "author_name" SET NOT NULL;
  ALTER TABLE "site_settings_locales" DROP COLUMN "author_name";`)
}
