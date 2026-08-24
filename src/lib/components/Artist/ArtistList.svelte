<script lang="ts">
  import type { Artist } from "@toil/vk-audio/types/client/section";

  type Props = {
    artists: Artist[];
  };

  let { artists }: Props = $props();
  const maxArtistsIdx = $derived(artists.length - 1);
</script>

<ul class="artists">
  {#each artists as artist, idx}
    <li class="artists-item">
      {#if artist.id}
        <a
          class="link"
          href="https://vk.com/{artist.id}"
          target="_blank"
          rel="noopener noreferrer">{artist.name}</a
        >
      {:else}
        {artist.name}
        <!-- don't move if to next line, because it's adds "space" symbol -->
      {/if}{#if idx < maxArtistsIdx},{/if}
    </li>
  {/each}
</ul>

<style>
  .artists {
    list-style: none;
    display: flex;
    gap: 0.25rem;
  }

  .artists-item {
    text-wrap: nowrap;
    font-weight: 500;
    color: var(--m3c-on-surface-variant);
  }
</style>
