import { env } from "$env/dynamic/private";
import { ScrobbleRepo } from "./repo";
import type {
  AudioScrobbleInfo,
  NewAudioScrobbleInfo,
  ScrobbleItem,
} from "./type";

const API_HOST = env.MALOJA_API_HOST;
const API_KEY_SECRET = env.MALOJA_API_KEY;
const USER_AGENT = "lixcy-backend/1.0.0";
const API_TIMEOUT = 5000;

type ScrobbleSuccessResponse = {
  status: "success" | "ok";
  track: unknown;
};

type ScrobbleErrorResponse = {
  status: "error" | "failure" | "no_operation";
  error: {
    type: string;
    desc: string;
  };
};

type ScrobbleResponse = ScrobbleErrorResponse | ScrobbleSuccessResponse;

export abstract class ScrobbleService {
  static async scrobble(data: ScrobbleItem): Promise<boolean> {
    try {
      const {
        title,
        artists,
        album,
        albumArtists: albumartists,
        duration,
        length,
      } = data;
      const albumName = album !== "unnamed" ? album : undefined;
      const res = await fetch(`${API_HOST}/apis/mlj_1/newscrobble`, {
        method: "POST",
        body: JSON.stringify({
          title,
          artists,
          ...albumName ? { album: albumName } : {},
          ...(albumName && albumartists?.length ? { albumartists } : {}),
          duration,
          length,
          key: API_KEY_SECRET,
        }),
        headers: {
          "content-type": "application/json",
          "user-agent": USER_AGENT,
        },
        signal: AbortSignal.timeout(API_TIMEOUT),
      });
      const result = (await res.json()) as ScrobbleResponse;
      if (result.status !== "ok" && result.status !== "success") {
        console.warn(`Maloja returned ${result.status} status. Failing...`);
        throw new Error((result as ScrobbleErrorResponse).error.desc);
      }

      console.log(`Scrobbled new track: ${artists.join(", ")} - ${title} | album: ${albumName ?? "N/A"}`);
      return true;
    } catch (err) {
      console.error(`Failed to scrobble to Maloja, because`, err);
      return false;
    }
  }

  static async getAudioScrobbleInfo(
    scrobbleId: string,
  ): Promise<AudioScrobbleInfo | undefined> {
    return await ScrobbleRepo.get(scrobbleId);
  }

  static async saveAudioScrobbleInfo(
    scrobbleId: string,
    info: NewAudioScrobbleInfo,
  ): Promise<AudioScrobbleInfo> {
    return await ScrobbleRepo.save(scrobbleId, info);
  }
}
