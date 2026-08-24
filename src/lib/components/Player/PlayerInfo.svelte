<script lang="ts">
  import type { Artist } from "@toil/vk-audio/types/client/section";
  import ArtistList from "../Artist/ArtistList.svelte";

  type Props = {
    title: string;
    artists: Artist[];
  };

  let { title, artists }: Props = $props();
</script>

<div class="player-info">
  <h3 class="player-title">{title}</h3>
  <ArtistList {artists} />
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
