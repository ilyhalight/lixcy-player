<script lang="ts">
  import type { AudioItem } from "@toil/vk-audio/types/client/section";
  import TracklistItem, {
    type Props as TracklistItemProps,
  } from "./TracklistItem.svelte";
  import { playerState } from "../../../routes/state.svelte";

  type Props = {
    audios: AudioItem[];
    onclick?: TracklistItemProps["onclick"];
    onlikeToggle: TracklistItemProps["onlikeToggle"];
  };

  let { audios, onclick, onlikeToggle }: Props = $props();
</script>

<ul class="tracklist">
  {#each audios as audio}
    {@const isSelected = audio.id === playerState.selectedAudio?.id}
    <TracklistItem {audio} {isSelected} {onclick} {onlikeToggle} />
  {/each}
</ul>

<style>
  .tracklist {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    list-style: none;
  }
</style>
