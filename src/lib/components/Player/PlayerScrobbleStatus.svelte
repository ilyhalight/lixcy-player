<script lang="ts">
  import iconMusicNoteRounded from "@ktibow/iconset-material-symbols/music-note-rounded";
  import iconMusicOffRounded from "@ktibow/iconset-material-symbols/music-off-rounded";
  import iconCloseRounded from "@ktibow/iconset-material-symbols/close-rounded";
  import iconAddRounded from "@ktibow/iconset-material-symbols/add-rounded";

  import {
    Button,
    Card,
    Chip,
    Dialog,
    Icon,
    TextField,
    sharedAxisTransition,
  } from "m3-svelte";

  import Tooltip, { type TooltipPosition } from "../Tooltip.svelte";
  import { saveMeta, type ScrobbleMeta } from "$lib/scrobbles/base";
  import { playerState } from "../../../routes/state.svelte";

  type Props = {
    playerFull?: boolean;
    position?: TooltipPosition;
    menuOpen?: boolean;
  };

  let {
    playerFull = false,
    position = "start",
    menuOpen = $bindable(false),
  }: Props = $props();
  let buttonSize = $derived<"m" | "s">(playerFull ? "m" : "s");

  type Option = {
    label: string;
    value: string;
  };

  let derivedArtistsOptions = $derived(() => {
    if (!playerState.scrobbleMeta?.artists) {
      return [];
    }

    return playerState.scrobbleMeta.artists.map<Option>((artist) => ({
      label: artist,
      value: `artists-${artist}`,
    }));
  });

  let options = $state<Option[]>([]);
  let chosenArtistsOptions = $state<string[]>([]);
  let title = $state<string>(
    playerState.scrobbleMeta?.title ?? playerState.computedAudioTitle,
  );
  let addArtistOpen = $state(false);
  let newArtistName = $state("");
  let isLoading = $state(false);

  let clearedTitle = $derived(title.trim());
  let allowedSave = $derived(
    Boolean(clearedTitle.length && chosenArtistsOptions.length) && !isLoading,
  );

  const closeAddArtist = () => {
    addArtistOpen = false;
    newArtistName = "";
  };

  const addArtist = () => {
    newArtistName = newArtistName.trim();
    if (!newArtistName) {
      return;
    }

    const value = `artists-${newArtistName}`;
    if (options.some((option) => option.value === value)) {
      return closeAddArtist();
    }

    const newOption: Option = {
      label: newArtistName,
      value,
    };

    options = [...options, newOption];
    chosenArtistsOptions = [...chosenArtistsOptions, newOption.value];
    closeAddArtist();
  };

  const saveScrobbleMeta = async () => {
    if (!playerState.scrobbleMeta) {
      return;
    }

    const [ownerId, audioId] = playerState.scrobbleMeta.id
      .split("_")
      .slice(1)
      .map(Number);
    const data = await saveMeta(ownerId, audioId, {
      artists: options
        .filter((option) => chosenArtistsOptions.includes(option.value))
        .map((option) => option.label),
      title,
      duration: playerState.computedAudioDuration,
    });
    if (!data) {
      return;
    }

    playerState.scrobbleMeta = data;
  };

  $effect(() => {
    title = playerState.scrobbleMeta?.title ?? playerState.computedAudioTitle;
    options = derivedArtistsOptions();
    chosenArtistsOptions = derivedArtistsOptions().map(
      (option) => option.value,
    );
    isLoading = false;
    closeAddArtist();
  });
</script>

<Tooltip text="Scrobble status" side="top" {position}>
  <Button
    variant="text"
    iconType="full"
    size={buttonSize}
    data-id="player-scrobble"
    data-scrobbled={playerState.isScrobbled}
    aria-label="Scrobble status"
    onclick={() => (menuOpen = true)}
  >
    <Icon
      icon={playerState.isScrobbled
        ? iconMusicNoteRounded
        : iconMusicOffRounded}
    />
  </Button>
</Tooltip>

<Dialog headline="Edit scrobble info" bind:open={menuOpen}>
  <Card variant="filled">
    <div class="card-wrapper">
      <div class="card-item">
        <h3>Title</h3>
        <div class="m3-container m3-form">
          <TextField label="Title" bind:value={title} />
        </div>
      </div>
      <div class="card-item">
        <h3>Artists</h3>
        <div class="m3-container m3-chips">
          {#each options as option}
            <Chip
              data-id="scrobble-chip"
              variant="general"
              value={option.value}
              selected={chosenArtistsOptions.includes(option.value)}
              onclick={() => {
                if (chosenArtistsOptions.includes(option.value)) {
                  chosenArtistsOptions = chosenArtistsOptions.filter(
                    (o) => o != option.value,
                  );
                  return;
                }

                chosenArtistsOptions = [...chosenArtistsOptions, option.value];
              }}
            >
              {option.label}
              <Button
                size="xs"
                variant="text"
                iconType="full"
                data-id="scrobble-chip-remove"
                aria-label="Remove artist"
                onclick={(event: Event) => {
                  event.stopPropagation();
                  options = options.filter((o) => o.value != option.value);
                }}
              >
                <Icon icon={iconCloseRounded} />
              </Button>
            </Chip>
          {/each}
          <Button
            size="xs"
            variant="outlined"
            iconType="full"
            aria-label="Add artist"
            data-id="scrobble-chip-add"
            square={true}
            onclick={(event: Event) => {
              event.stopPropagation();
              addArtistOpen = true;
            }}
          >
            <Icon icon={iconAddRounded} />
          </Button>
        </div>
        {#if addArtistOpen}
          <div
            class="m3-container m3-form"
            in:sharedAxisTransition={{ direction: "Y", rightSeam: false }}
          >
            <TextField label="Artist name" bind:value={newArtistName} />
            <div>
              <Button size="s" onclick={addArtist}>Add artist</Button>
              <Button size="s" variant="text" onclick={closeAddArtist}
                >Cancel</Button
              >
            </div>
          </div>
        {/if}
      </div>
    </div>
  </Card>
  {#snippet buttons()}
    <Button
      variant="outlined"
      onclick={() => {
        menuOpen = false;
      }}>Close</Button
    >
    <Button
      variant="tonal"
      disabled={!allowedSave}
      onclick={async () => {
        if (!allowedSave) {
          return;
        }

        try {
          isLoading = true;
          await saveScrobbleMeta();
        } catch (error) {
          console.error(error);
        } finally {
          isLoading = false;
        }
        menuOpen = false;
      }}>Save</Button
    >
  {/snippet}
</Dialog>

<style>
  :global(.m3-container[data-id="player-scrobble"]) {
    color: var(--m3c-on-surface-variant) !important;
    transition: color 0.2s var(--m3-easing);
  }

  :global(.m3-container[data-id="player-scrobble"][data-scrobbled="true"]) {
    color: var(--success-color) !important;
  }

  .card-wrapper {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    max-width: 500px;
    min-width: 250px;
    width: 100%;
  }

  @media screen and (min-width: 768px) {
    .card-wrapper {
      min-width: calc(500px - 2rem);
    }
  }

  .card-item {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .m3-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .m3-chips > :global([data-id="scrobble-chip"] > span) {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .m3-chips
    > :global([data-id="scrobble-chip"] [data-id="scrobble-chip-remove"]) {
    margin-right: -0.75rem;
  }

  .m3-chips > :global([data-id="scrobble-chip-add"]) {
    --square-shape: var(--m3-chip-shape);
  }

  .m3-form {
    --density: -2;
    display: flex;
    gap: 0.5rem;
    flex-direction: column;
  }

  @media screen and (max-width: 768px) {
    .m3-form {
      align-items: stretch;
    }
  }
</style>
