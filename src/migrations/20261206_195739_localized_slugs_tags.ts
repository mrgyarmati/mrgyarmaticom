import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Slugs (posts, projects, series, categories, tags) and tag names become per language.
 * The current value is copied into every existing language row, so all URLs keep working;
 * a language without a row yet has no slug of its own, and the site falls back to the other
 * language's slug for it.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "tags_locales" (
    "name" varchar NOT NULL,
    "slug" varchar NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );
  ALTER TABLE "tags_locales" ADD CONSTRAINT "tags_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;

  DROP INDEX "posts_slug_idx";
  DROP INDEX "_posts_v_version_version_slug_idx";
  DROP INDEX "projects_slug_idx";
  DROP INDEX "_projects_v_version_version_slug_idx";
  DROP INDEX "series_slug_idx";
  DROP INDEX "categories_slug_idx";
  DROP INDEX "tags_slug_idx";

  ALTER TABLE "posts_locales" ADD COLUMN "slug" varchar;
  ALTER TABLE "_posts_v_locales" ADD COLUMN "version_slug" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "slug" varchar;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_slug" varchar;
  ALTER TABLE "series_locales" ADD COLUMN "slug" varchar;
  ALTER TABLE "categories_locales" ADD COLUMN "slug" varchar;

  -- Copy the shared values into each language.
  UPDATE "posts_locales" l SET "slug" = p."slug" FROM "posts" p WHERE l."_parent_id" = p."id";
  UPDATE "_posts_v_locales" l SET "version_slug" = v."version_slug" FROM "_posts_v" v WHERE l."_parent_id" = v."id";
  UPDATE "projects_locales" l SET "slug" = p."slug" FROM "projects" p WHERE l."_parent_id" = p."id";
  UPDATE "_projects_v_locales" l SET "version_slug" = v."version_slug" FROM "_projects_v" v WHERE l."_parent_id" = v."id";
  UPDATE "series_locales" l SET "slug" = s."slug" FROM "series" s WHERE l."_parent_id" = s."id";
  UPDATE "categories_locales" l SET "slug" = c."slug" FROM "categories" c WHERE l."_parent_id" = c."id";
  INSERT INTO "tags_locales" ("name", "slug", "_locale", "_parent_id")
    SELECT t."name", t."slug", l.code::"_locales", t."id"
    FROM "tags" t CROSS JOIN (VALUES ('hu'), ('en')) AS l(code);

  ALTER TABLE "series_locales" ALTER COLUMN "slug" SET NOT NULL;
  ALTER TABLE "categories_locales" ALTER COLUMN "slug" SET NOT NULL;

  CREATE UNIQUE INDEX "tags_slug_idx" ON "tags_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "tags_locales_locale_parent_id_unique" ON "tags_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "tags_locales_parent_id_idx" ON "tags_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "posts_locales" USING btree ("slug","_locale");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "_posts_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "projects_slug_idx" ON "projects_locales" USING btree ("slug","_locale");
  CREATE INDEX "_projects_v_version_version_slug_idx" ON "_projects_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "series_slug_idx" ON "series_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "categories_slug_idx" ON "categories_locales" USING btree ("slug","_locale");

  ALTER TABLE "posts" DROP COLUMN "slug";
  ALTER TABLE "_posts_v" DROP COLUMN "version_slug";
  ALTER TABLE "projects" DROP COLUMN "slug";
  ALTER TABLE "_projects_v" DROP COLUMN "version_slug";
  ALTER TABLE "series" DROP COLUMN "slug";
  ALTER TABLE "categories" DROP COLUMN "slug";
  ALTER TABLE "tags" DROP COLUMN "name";
  ALTER TABLE "tags" DROP COLUMN "slug";`)
}

/** Back to shared values: the Hungarian one wins, else any language's. */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP INDEX "posts_slug_idx";
  DROP INDEX "_posts_v_version_version_slug_idx";
  DROP INDEX "projects_slug_idx";
  DROP INDEX "_projects_v_version_version_slug_idx";
  DROP INDEX "series_slug_idx";
  DROP INDEX "categories_slug_idx";

  ALTER TABLE "posts" ADD COLUMN "slug" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_slug" varchar;
  ALTER TABLE "projects" ADD COLUMN "slug" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_slug" varchar;
  ALTER TABLE "series" ADD COLUMN "slug" varchar;
  ALTER TABLE "categories" ADD COLUMN "slug" varchar;
  ALTER TABLE "tags" ADD COLUMN "name" varchar;
  ALTER TABLE "tags" ADD COLUMN "slug" varchar;

  UPDATE "posts" p SET "slug" = (SELECT l."slug" FROM "posts_locales" l WHERE l."_parent_id" = p."id" AND l."slug" IS NOT NULL ORDER BY (l."_locale" = 'hu') DESC LIMIT 1);
  UPDATE "_posts_v" p SET "version_slug" = (SELECT l."version_slug" FROM "_posts_v_locales" l WHERE l."_parent_id" = p."id" AND l."version_slug" IS NOT NULL ORDER BY (l."_locale" = 'hu') DESC LIMIT 1);
  UPDATE "projects" p SET "slug" = (SELECT l."slug" FROM "projects_locales" l WHERE l."_parent_id" = p."id" AND l."slug" IS NOT NULL ORDER BY (l."_locale" = 'hu') DESC LIMIT 1);
  UPDATE "_projects_v" p SET "version_slug" = (SELECT l."version_slug" FROM "_projects_v_locales" l WHERE l."_parent_id" = p."id" AND l."version_slug" IS NOT NULL ORDER BY (l."_locale" = 'hu') DESC LIMIT 1);
  UPDATE "series" p SET "slug" = (SELECT l."slug" FROM "series_locales" l WHERE l."_parent_id" = p."id" ORDER BY (l."_locale" = 'hu') DESC LIMIT 1);
  UPDATE "categories" p SET "slug" = (SELECT l."slug" FROM "categories_locales" l WHERE l."_parent_id" = p."id" ORDER BY (l."_locale" = 'hu') DESC LIMIT 1);
  UPDATE "tags" p SET "name" = l."name", "slug" = l."slug" FROM (SELECT DISTINCT ON ("_parent_id") * FROM "tags_locales" ORDER BY "_parent_id", ("_locale" = 'hu') DESC) l WHERE l."_parent_id" = p."id";

  ALTER TABLE "series" ALTER COLUMN "slug" SET NOT NULL;
  ALTER TABLE "categories" ALTER COLUMN "slug" SET NOT NULL;
  ALTER TABLE "tags" ALTER COLUMN "name" SET NOT NULL;
  ALTER TABLE "tags" ALTER COLUMN "slug" SET NOT NULL;

  CREATE UNIQUE INDEX "posts_slug_idx" ON "posts" USING btree ("slug");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "_posts_v" USING btree ("version_slug");
  CREATE UNIQUE INDEX "projects_slug_idx" ON "projects" USING btree ("slug");
  CREATE INDEX "_projects_v_version_version_slug_idx" ON "_projects_v" USING btree ("version_slug");
  CREATE UNIQUE INDEX "series_slug_idx" ON "series" USING btree ("slug");
  CREATE UNIQUE INDEX "categories_slug_idx" ON "categories" USING btree ("slug");
  CREATE UNIQUE INDEX "tags_slug_idx" ON "tags" USING btree ("slug");

  DROP TABLE "tags_locales" CASCADE;
  ALTER TABLE "posts_locales" DROP COLUMN "slug";
  ALTER TABLE "_posts_v_locales" DROP COLUMN "version_slug";
  ALTER TABLE "projects_locales" DROP COLUMN "slug";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_slug";
  ALTER TABLE "series_locales" DROP COLUMN "slug";
  ALTER TABLE "categories_locales" DROP COLUMN "slug";`)
}
