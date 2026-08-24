export type ScrobbleItem = {
  title: string;
  artists: string[];
  album?: string;
  albumArtists?: string[];
  duration: number;
  length: number;
};
