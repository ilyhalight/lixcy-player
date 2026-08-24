import type { Generated } from "kysely";

export type ArtistTable = {
  id: Generated<number>;
  name: string;
};

export type TrackTable = {
  id: Generated<number>;
  title: string;
  duration: number;
};

export type ScrobbleMetaTable = {
  id: string;
  trackId: number;
};

export type ScrobbleArtistsMetaTable = {
  metaId: string;
  artistId: number;
};
