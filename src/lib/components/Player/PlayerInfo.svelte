<script lang="ts">
  import ArtistList from "../Artist/ArtistList.svelte";
  import { playerState } from "../../../routes/state.svelte";
</script>

<div class="player-info">
  <h3 class="player-title">{playerState.computedAudioTitle}</h3>
  <ArtistList artists={playerState.computedAudioArtists} />
</div>

<style>
  .player-info {
    word-break: break-word;
  }

  :global(.player-full) .player-info {
    width: 100%;
  }

  :global(.player-full) .player-title {
    font-size: 2rem;
  }

  :global(.player-full .artists-item) {
    font-size: 1.5rem;
  }

  @media screen and (max-height: 625px) {
    .player-info {
      max-width: min(55vh, 100%);
      align-self: start;
    }
  }
</style>
