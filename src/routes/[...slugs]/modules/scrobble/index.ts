import { Elysia } from "elysia";
import { ScrobbleService } from "$server/scrobble/service";
import {
  ScrobbleItem,
  NewAudioScrobbleInfo,
  AudioScrobbleInfo,
  AudioScrobbleInfoParams,
} from "$server/scrobble/type";
import { ScrobbleMetaNotFound } from "$server/scrobble/error";

const prefix = "vk";

export default new Elysia().group("/scrobble", (app) =>
  app
    .post(
      "/",
      async ({ body }) => {
        return await ScrobbleService.scrobble(body);
      },
      {
        body: ScrobbleItem,
      },
    )
    .get(
      "/:ownerId/:audioId/meta",
      async ({ params: { ownerId, audioId } }) => {
        const meta = await ScrobbleService.getAudioScrobbleInfo(
          `${prefix}_${ownerId}_${audioId}`,
        );
        if (!meta) {
          throw new ScrobbleMetaNotFound();
        }

        return meta;
      },
      {
        params: AudioScrobbleInfoParams,
        response: {
          200: AudioScrobbleInfo,
        },
      },
    )
    .post(
      "/:ownerId/:audioId/meta",
      async ({
        params: { ownerId, audioId },
        body: { title, artists, duration },
      }) => {
        return await ScrobbleService.saveAudioScrobbleInfo(
          `${prefix}_${ownerId}_${audioId}`,
          {
            title,
            artists,
            duration,
          },
        );
      },
      {
        body: NewAudioScrobbleInfo,
        params: AudioScrobbleInfoParams,
        response: {
          200: AudioScrobbleInfo,
        },
      },
    ),
);
