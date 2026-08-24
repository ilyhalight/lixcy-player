import { app } from "$lib/api";

export type ScrobbleItem = {
  title: string;
  artists: string[];
  album?: string;
  albumArtists?: string[];
  duration: number;
  length: number;
};

export type ScrobbleMeta = {
  title: string;
  artists: string[];
  id: string;
  trackId: number;
};

export type ScrobbleMetaItem = {
  artists: string[];
  title: string;
  duration: number;
};

export async function getMeta(ownerId: number, audioId: number) {
  const { data, error } = await app.api
    .scrobble({
      ownerId,
    })({
      audioId,
    })
    .meta.get();
  if (error) {
    return null;
  }

  return data;
}

export async function saveMeta(
  ownerId: number,
  audioId: number,
  item: ScrobbleMetaItem,
) {
  const { data, error } = await app.api
    .scrobble({
      ownerId,
    })({
      audioId,
    })
    .meta.post(item);
  if (error) {
    console.error(error);
    return null;
  }

  return data;
}
