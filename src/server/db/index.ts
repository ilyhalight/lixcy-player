import { fileURLToPath } from "node:url";
import path, { dirname } from "node:path";
import { Kysely, ParseJSONResultsPlugin } from "kysely";
import { BunWorkerDialect } from "kysely-bun-worker";

import type {
  ArtistTable,
  ScrobbleArtistsMetaTable,
  ScrobbleMetaTable,
  TrackTable,
} from "$server/scrobble/schema";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SQLITE_PATH = path.join(__dirname, "..", "..", "..", "data", "lixcy.db");

export type Database = {
  artists: ArtistTable;
  tracks: TrackTable;
  scrobbles_meta: ScrobbleMetaTable;
  scrobble_artists_meta: ScrobbleArtistsMetaTable;
};

const dialect = new BunWorkerDialect({
  url: SQLITE_PATH,
});

export const db = new Kysely<Database>({
  dialect,
  plugins: [new ParseJSONResultsPlugin()],
});
