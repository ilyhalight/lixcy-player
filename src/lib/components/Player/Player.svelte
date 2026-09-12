<script lang="ts">
  import { MediaRemoteControl, type MediaTimeChangeEvent } from "vidstack";
  import type { AudioItem } from "@toil/vk-audio/types/client/section";

  import PlayerLeftPart from "./PlayerLeftPart.svelte";
  import PlayerMiddleActions from "./PlayerMiddleActions.svelte";
  import PlayerProgress from "./PlayerProgress.svelte";
  import PlayerVolume from "./PlayerVolume.svelte";
  import { onMount } from "svelte";
  import { getMeta, type ScrobbleItem } from "$lib/scrobbles/base";
  import { MalojaScrobbler } from "$lib/scrobbles/maloja";
  import PlayerScrobbleStatus from "./PlayerScrobbleStatus.svelte";
  import { playerState } from "../../../routes/state.svelte";

  type Props = {
    mediaPlayer: HTMLElement | null;
    changeSource: (audio: AudioItem) => Promise<void>;
  };

  const remote = new MediaRemoteControl();

  let { mediaPlayer, changeSource }: Props = $props();

  // progress
  let progress = $state(0);
  let totalTime = $state(0);
  let minScrobbleTime = $derived(totalTime / 3);

  // toggles
  let playerFull = $state(false);
  let canScrobble = $derived(
    minScrobbleTime > 10 && playerState.playingTime > minScrobbleTime,
  );

  const getScrobbleMetaBySelected = () => {
    if (!playerState.selectedAudio) {
      return undefined;
    }

    const { title, artists, ownerId, id: trackId } = playerState.selectedAudio;

    return {
      title: title,
      artists: artists.map((artist) => artist.name),
      id: `vk_${ownerId}_${trackId}`,
      trackId: trackId,
    };
  };

  $effect(() => {
    if (!canScrobble) {
      return;
    }

    (async () => {
      await scrobble();
    })();
  });

  $effect(() => {
    console.log("scrobbleMeta updated", playerState.scrobbleMeta);
  });

  $effect(() => {
    if (!playerState.selectedAudio) {
      return;
    }

    const { id: audioId, ownerId } = playerState.selectedAudio;
    playerState.scrobbleMeta = getScrobbleMetaBySelected();
    (async () => {
      const scrobbleData = await getMeta(ownerId, audioId);
      if (!scrobbleData) {
        return;
      }

      playerState.scrobbleMeta = scrobbleData;
    })();
  });

  const onPlayPause = () =>
    playerState.isPlaying ? remote.pause() : remote.play();
  function onProgressClick(event: PointerEvent) {
    if (!playerState.selectedAudio || !event.target) {
      return;
    }

    const progressSlider = (event.target as HTMLElement).closest(
      '[data-id="player-time-slider"]',
    );
    if (!progressSlider) {
      return;
    }
    const percent = event.offsetX / progressSlider.clientWidth;
    const duration = playerState.selectedAudio.duration * percent;
    remote.seek(duration);
  }

  async function scrobble() {
    if (
      !canScrobble ||
      playerState.isScrobbled ||
      !playerState.selectedAudio ||
      !playerState.scrobbleMeta
    ) {
      return;
    }

    const { album } = playerState.selectedAudio;
    const { title, artists } = playerState.scrobbleMeta;
    const albumName =
      album && album.title !== "unnamed" ? album.title : undefined;
    const data: ScrobbleItem = {
      title,
      artists,
      album: albumName,
      albumArtists: albumName ? artists : undefined,
      length: playerState.selectedAudio.duration,
      duration: playerState.playingTime,
    };

    playerState.isScrobbled = true;
    await MalojaScrobbler.scrobble(data);
  }

  onMount(async () => {
    const player = remote.getPlayer(mediaPlayer);
    if (!player) {
      console.error("failed to get player");
      return;
    }

    player.addEventListener("time-change", (event) => {
      playerState.playingTime = (event as MediaTimeChangeEvent).detail;
      totalTime = player.duration;
      progress = (playerState.playingTime / player.duration) * 100;
    });

    player.addEventListener("play", () => {
      playerState.isPlaying = true;
    });

    player.addEventListener("pause", () => {
      playerState.isPlaying = false;
    });

    player.addEventListener("ended", async () => {
      playerState.isPlaying = false;
      if (playerState.nextAudio) {
        await changeSource(playerState.nextAudio);
      }
    });

    player.addEventListener("loaded-data", () => {
      remote.changeVolume(playerState.volume);
    });

    player.addEventListener("volume-change", () => {
      const player = remote.getPlayer();
      if (!player) {
        return;
      }

      playerState.isMuted = player.muted;
    });
  });
</script>

<section
  class={{
    player: true,
    "player-full": playerFull,
  }}
>
  <PlayerLeftPart bind:playerFull {onPlayPause} />
  <div class="player-middle">
    <PlayerMiddleActions
      {playerFull}
      onClickPrev={async () =>
        playerState.prevAudio && (await changeSource(playerState.prevAudio))}
      onClickNext={async () =>
        playerState.nextAudio && (await changeSource(playerState.nextAudio))}
      onClickPlayPause={onPlayPause}
      onClickVolume={() => remote.toggleMuted()}
    />
    <PlayerProgress {progress} {onProgressClick} />
  </div>
  <div class="player-right">
    {#if !playerFull}
      <PlayerScrobbleStatus {playerFull} position="center" />
      <div class="player-volume-wrapper">
        <PlayerVolume onclick={() => remote.toggleMuted()} />
      </div>
    {/if}
  </div>
</section>

<style>
  .player {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 1rem;

    position: fixed;
    z-index: 1111;
    width: 100%;
    background: var(--m3c-primary-container);
    border-radius: var(--m3-shape-large);
    bottom: 0;
  }

  .player-middle {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    max-width: 300px;
    width: 100%;
    align-items: center;
  }

  .player-right {
    display: flex;
    align-items: center;
    gap: 0.125rem;
  }

  .player-volume-wrapper {
    max-width: min(220px, 100%);
    width: 100%;
  }

  :global(body:has(.player-full)) {
    overflow: hidden;
  }

  .player-full {
    flex-direction: column;
    position: absolute;
    justify-content: center;
    z-index: 1111;
    width: 100%;
    background: var(--m3c-primary-container);
    border-radius: var(--m3-shape-large);
    bottom: 0;
    gap: 2rem;
    height: 100%;
  }

  .player-full .player-middle {
    flex-direction: column-reverse;
    min-width: 100%;
  }

  .player-full .player-right {
    display: none;
  }

  @media screen and (max-width: 768px) {
    .player {
      justify-content: start;
      flex-direction: column;
    }

    .player-right {
      display: none;
    }

    .player-middle {
      max-width: 100%;
    }
  }
</style>
