<script lang="ts">
  import { Tabs, LoadingIndicator, Card, TextFieldOutlined } from "m3-svelte";
  import "vidstack/player";
  import { MediaRemoteControl } from "vidstack";
  import iconSearch from "@ktibow/iconset-material-symbols/search";

  import { LixcyRelay } from "$lib/sources/relay";
  import type { AudioItem } from "@toil/vk-audio/types/client/section";
  import Tracklist from "$lib/components/Tracklist/Tracklist.svelte";
  import Player from "$lib/components/Player/Player.svelte";

  import { debounce } from "$lib/utils";
  import { navigateState, pageState, playerState } from "./state.svelte";

  const remote = new MediaRemoteControl();

  const UNAVAILABLE_TABS = [
    "PUldVA8FR0RzSVNUUEwbCikZDFQZFlJEfFpFVA0WUVRyXVFEDAZSUzs",
    "PUldVA8FR0RzSVNUR1UPDykYHRdBXQQINUlFVAwWUVdqSVFUDwZfUH5ZUEQMARY",
    "PUldVA8FR0RzSVNUU1sHCikcABhSax4WIgodE0YWR0R_SVNHGRZTRHxZXUANBlJUf14U",
  ];

  let mediaPlayer: HTMLElement | null = $state(null);
  let currentSrc = $state("stub.m3u8")

  let search = $state("");
  let pageTitle = $derived(playerState.fullAudioName ?? `Lixcy Player`);

  async function searchAudio(query: string) {
    const result = await LixcyRelay.searchAudio(query);
    const isEmptyResult = !result || (result && !result.audios.length);
    if (isEmptyResult) {
      navigateState.isSearchResult = false;
      playerState.audioList = playerState.prevAudioList;
      return;
    }

    if (!navigateState.isSearchResult) {
      playerState.prevAudioList = playerState.audioList;
    }

    navigateState.isSearchResult = true;
    playerState.audioList = result.audios;
  }

  async function changeSource(audio: AudioItem) {
    const player = remote.getPlayer(mediaPlayer);
    if (!player) {
      console.error("failed to get player");
      return;
    }

    const provider = player.provider;
    if (!provider) {
      console.error("failed to get player provider");
      return;
    }

    player.pause();
    await provider.pause();
    currentSrc = audio.fileUrl;
    await provider.loadSource({
      src: audio.fileUrl,
      type: audio.fileUrl.includes(".m3u8") ? "application/x-mpegurl" : "audio/mpeg",
    });

    playerState.selectedAudio = audio;
    remote.changeVolume(playerState.volume);
    remote.changeDuration(0);
    playerState.playingTime = 0;
    playerState.isScrobbled = false;
    remote.play();
    await provider.play();
    playerState.isPlaying = true;
  }

  async function getPageData(sectionId?: string) {
    const sections = await LixcyRelay.getSections();
    if (!sections) {
      throw new Error("Failed to load sections data");
    }

    const musicSection = sections.sections.find((sec) =>
      sec.title.toLowerCase().includes("music"),
    );

    const usedSectionId =
      sectionId || musicSection?.id || sections.defaultSection;
    const section = await LixcyRelay.getSection(usedSectionId);
    navigateState.current.id = usedSectionId;
    if (!section) {
      throw new Error("Failed to load section data");
    }

    // tabs = sections.sections.map((sec) => ({
    //   name: sec.title,
    //   value: sec.id,
    // }));

    const musicTab = sections.sections.find((sec) => sec.id === usedSectionId);

    pageState.section = section;
    pageState.tabs = [
      {
        name: "Explore",
        value: "explore",
      },
      ...(musicTab
        ? [
            {
              name: musicTab.title,
              value: musicTab.id,
            },
          ]
        : []),
    ];

    playerState.audioList = section.audios;

    return {
      sections,
      section,
    };
  }

  const onSearch = async () => {
    await searchAudio(search);
  };

  const onSearchInputStop = debounce(async () => {
    await onSearch();
  }, 350);
</script>

<svelte:head>
  <title>{pageTitle}</title>
</svelte:head>

{#if !!playerState.selectedAudio}
  <Player {mediaPlayer} {changeSource} />
{/if}

<section class="player-page">
  {#await getPageData(navigateState.current.id)}
    <div class="player-loading">
      <LoadingIndicator title="loading page data..." />
    </div>
  {:then data}
    <div class="player-tabs">
      <Tabs items={pageState.tabs} bind:tab={navigateState.current.id} />
    </div>

    <div class="player-search">
      <TextFieldOutlined
        label="Search..."
        trailing={{
          icon: iconSearch,
          onclick: onSearch,
        }}
        bind:value={search}
        enter={onSearch}
        oninput={onSearchInputStop}
      />
    </div>

    <Card variant="elevated">
      <h1>
        {navigateState.current.title}
      </h1>
    </Card>
    {#if UNAVAILABLE_TABS.includes(navigateState.current.tab?.value!)}
      <p>This tab isn't supported yet :c</p>
    {:else}
      <Tracklist
        audios={playerState.audioList ?? data.section.audios}
        onclick={changeSource}
        onlikeToggle={async (audio: AudioItem, isLiked: boolean) => {
          await LixcyRelay.toggleLike(audio.id, audio.ownerId, isLiked);
          audio.isLiked = !isLiked;
        }}
      />
    {/if}
  {/await}
</section>

<media-player
  bind:this={mediaPlayer}
  volume={playerState.volume}
  viewType="audio"
  streamType="on-demand"
  logLevel="warn"
  // load="custom"
  crossOrigin
  playsInline
  class="internal-media-player"
  src={currentSrc}
  onvolumechangecapture={(event) => {
    const target = event.target as HTMLMediaElement;
    if (!target || !(target instanceof HTMLAudioElement)) {
      return;
    }

    if (target.volume !== playerState.volume) {
      target.volume = playerState.volume;
    }
  }}
>
<media-provider></media-provider>
  <!-- <media-audio-layout></media-audio-layout> -->
</media-player>

<style>
  .player-page {
    padding: 1rem;
    padding-bottom: 120px;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .player-loading {
    width: 100%;
    height: 75vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .player-search {
    display: flex;
  }

  .player-search > :global(.m3-container) {
    width: 100%;
  }

  .player-tabs {
    display: flex;
    overflow-x: auto;
  }

  /* if we set display none - media player will throw media errors */
  .internal-media-player {
    position: absolute;
    z-index: -1;
    width: 0;
    height: 0;
    visibility: hidden;
    opacity: 0;
  }
</style>
