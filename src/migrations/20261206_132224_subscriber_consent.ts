import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "subscribers" ADD COLUMN "consented_at" timestamp(3) with time zone;
  ALTER TABLE "subscribers" ADD COLUMN "consent_locale" varchar;
  ALTER TABLE "subscribers" ADD COLUMN "consent_text" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "subscribers" DROP COLUMN "consented_at";
  ALTER TABLE "subscribers" DROP COLUMN "consent_locale";
  ALTER TABLE "subscribers" DROP COLUMN "consent_text";`)
}
