import { type Kysely, sql } from "kysely";

export async function up(db: Kysely<any>): Promise<void> {
  await sql`PRAGMA journal_mode = WAL`.execute(db);
  await sql`PRAGMA foreign_keys = ON`.execute(db);

  await db.schema
    .createTable("artists")
    .addColumn("id", "integer", (col) => col.primaryKey())
    .addColumn("name", "text", (col) => col.notNull().unique())
    .execute();

  await db.schema
    .createTable("tracks")
    .addColumn("id", "integer", (col) => col.primaryKey())
    .addColumn("title", "text", (col) => col.notNull())
    .addColumn("duration", "integer", (col) =>
      col.notNull().check(sql`duration > 0`),
    )
    .addUniqueConstraint("unique_title_duration", ["title", "duration"])
    .execute();

  await db.schema
    .createTable("scrobbles_meta")
    .addColumn("id", "text", (col) => col.primaryKey())
    .addColumn("trackId", "integer", (col) => col.notNull())
    .addForeignKeyConstraint(
      "trackId_foreign",
      ["trackId"],
      "tracks",
      ["id"],
      (cb) => cb.onDelete("cascade"),
    )
    .execute();

  await db.schema
    .createTable("scrobble_artists_meta")
    .addColumn("metaId", "text", (col) => col.notNull())
    .addColumn("artistId", "integer", (col) => col.notNull())
    .addForeignKeyConstraint(
      "metaId_foreign",
      ["metaId"],
      "scrobbles_meta",
      ["id"],
      (cb) => cb.onDelete("cascade"),
    )
    .addForeignKeyConstraint(
      "artistId_foreign",
      ["artistId"],
      "artists",
      ["id"],
      (cb) => cb.onDelete("cascade"),
    )
    .addUniqueConstraint("unique_meta_artist", ["metaId", "artistId"])
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable("scrobble_artists_meta").execute();
  await db.schema.dropTable("scrobbles_meta").execute();
  await db.schema.dropTable("tracks").execute();
  await db.schema.dropTable("artists").execute();
}
