<script lang="ts">
  import { LinearProgress } from "m3-svelte";
  import PlayerProgressTiming from "./PlayerProgressTiming.svelte";
  import { playerState } from "../../../routes/state.svelte";

  type Props = {
    progress: number;
    onProgressClick?: (event: PointerEvent) => void;
  };

  let { progress, onProgressClick }: Props = $props();
</script>

<div class="player-progress">
  <PlayerProgressTiming seconds={playerState.playingTime} />
  <LinearProgress
    percent={progress}
    height={8}
    title="Playing progress"
    // @ts-ignore: sad, also we can't use onclick var to shortcut, because it will show error even if line has ts-ignore
    onclick={onProgressClick}
    data-id="player-time-slider"
  />
  <PlayerProgressTiming seconds={playerState.computedAudioDuration} />
</div>

<style>
  .player-progress {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .player-progress > :global([data-id="player-time-slider"]) {
    width: 100%;
    cursor: pointer;
  }

  .player-progress > :global([data-id="player-time-slider"] > .percent),
  .player-progress > :global([data-id="player-time-slider"] > .track) {
    pointer-events: none;
  }
</style>
