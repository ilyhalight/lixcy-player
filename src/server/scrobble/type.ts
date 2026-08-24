import { t } from "elysia";

const Artists = t.Array(t.String());

export const ScrobbleItem = t.Object({
  title: t.String(),
  artists: Artists,
  album: t.Optional(t.String()),
  albumArtists: t.Optional(Artists),
  duration: t.Number(),
  length: t.Number(),
});
export type ScrobbleItem = typeof ScrobbleItem.static;

export const NewAudioScrobbleInfo = t.Object({
  title: t.String(),
  duration: t.Number(),
  artists: Artists,
});
export type NewAudioScrobbleInfo = typeof NewAudioScrobbleInfo.static;

export const AudioScrobbleInfo = t.Object({
  id: t.String(),
  trackId: t.Number(),
  title: t.String(),
  artists: Artists,
});
export type AudioScrobbleInfo = typeof AudioScrobbleInfo.static;

export const AudioScrobbleInfoParams = t.Object({
  audioId: t.Number(),
  ownerId: t.Number(),
});
