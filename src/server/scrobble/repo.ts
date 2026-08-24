import { sql, Transaction } from "kysely";

import { db, type Database } from "$server/db";
import type { NewAudioScrobbleInfo } from "./type";

export abstract class ScrobbleRepo {
  static async get(scrobbleId: string) {
    return await db
      .selectFrom("scrobbles_meta as m")
      .innerJoin("tracks as t", "t.id", "m.trackId")
      .leftJoin("scrobble_artists_meta as ma", "ma.metaId", "m.id")
      .leftJoin("artists as a", "a.id", "ma.artistId")
      .select([
        "m.id",
        "t.id as trackId",
        "t.title",
        sql<string[]>`
          coalesce(
            json_group_array(a.name)
              filter (where a.id is not null),
            json('[]')
          )
        `.as("artists"),
      ])
      .where("m.id", "=", scrobbleId)
      .groupBy(["m.id", "t.id", "t.title"])
      .executeTakeFirst();
  }

  private static async getTrackId(
    trx: Transaction<Database>,
    title: string,
    duration: number,
  ) {
    const created = await trx
      .insertInto("tracks")
      .values({
        title,
        duration,
      })
      .onConflict((oc) => oc.columns(["title", "duration"]).doNothing())
      .returning("id")
      .executeTakeFirst();
    if (created) {
      return created.id;
    }

    return (await trx
      .selectFrom("tracks")
      .where("title", "=", title)
      .where("duration", "=", duration)
      .select("id")
      .executeTakeFirst())!.id;
  }

  private static async getArtistId(trx: Transaction<Database>, name: string) {
    const created = await trx
      .insertInto("artists")
      .values({
        name,
      })
      .onConflict((oc) => oc.columns(["name"]).doNothing())
      .returning("id")
      .executeTakeFirst();
    if (created) {
      return created.id;
    }

    return (await trx
      .selectFrom("artists")
      .where("name", "=", name)
      .select("id")
      .executeTakeFirst())!.id;
  }

  private static async getMetaId(
    trx: Transaction<Database>,
    scrobbleId: string,
    trackId: number,
  ) {
    const created = await trx
      .insertInto("scrobbles_meta")
      .values({
        id: scrobbleId,
        trackId,
      })
      .onConflict((oc) =>
        oc.columns(["id"]).doUpdateSet({
          trackId,
        }),
      )
      .returning("id")
      .executeTakeFirst();
    if (created) {
      return created.id;
    }

    return (await trx
      .selectFrom("scrobbles_meta")
      .where("id", "=", scrobbleId)
      .select("id")
      .executeTakeFirst())!.id;
  }

  private static async removeOldArtistMeta(
    trx: Transaction<Database>,
    metaId: string,
    artistIds: number[],
  ) {
    const existingArtistIds = await trx
      .selectFrom("scrobble_artists_meta")
      .where("metaId", "=", metaId)
      .select("artistId")
      .execute();
    if (!existingArtistIds.length) {
      return;
    }

    const existingArtistIdArr = existingArtistIds.map((row) => row.artistId);
    const artistMetaIdsToDelete = existingArtistIdArr.filter(
      (id) => !artistIds.includes(id),
    );
    if (!artistMetaIdsToDelete.length) {
      return;
    }

    await trx
      .deleteFrom("scrobble_artists_meta")
      .where("metaId", "=", metaId)
      .where("artistId", "in", artistMetaIdsToDelete)
      .execute();
  }

  static async save(
    scrobbleId: string,
    { title, duration, artists }: NewAudioScrobbleInfo,
  ) {
    return await db.transaction().execute(async (trx) => {
      const trackId = await this.getTrackId(trx, title, duration);
      let artistIds: number[] = [];
      for (const artist of artists) {
        const artistId = await this.getArtistId(trx, artist);
        artistIds.push(artistId);
      }

      const metaId = await this.getMetaId(trx, scrobbleId, trackId);
      await this.removeOldArtistMeta(trx, metaId, artistIds);
      await trx
        .insertInto("scrobble_artists_meta")
        .values(
          artistIds.map((artistId) => ({
            metaId,
            artistId,
          })),
        )
        .onConflict((oc) => oc.columns(["metaId", "artistId"]).doNothing())
        .execute();

      return {
        id: scrobbleId,
        trackId,
        title,
        artists,
      };
    });
  }
}
