import type { ScrobbleMeta } from "$lib/scrobbles/base";
import type {
  Artist,
  AudioItem,
  AudioSection,
} from "@toil/vk-audio/types/client/section";

export type Tab = {
  name: string;
  value: string;
};

type PageState = {
  section: AudioSection | null;
  tabs: Tab[];
};

export const pageState = $state<PageState>({
  section: null,
  tabs: [],
});

interface NavigateState {
  isSearchResult: boolean;
  current: {
    id: string;
    get tab(): Tab | undefined;
    get title(): string;
  };
}

export const navigateState = $state<NavigateState>({
  isSearchResult: false,
  current: {
    id: "",
    get tab() {
      return pageState.tabs.find((t) => t.value === this.id);
    },
    get title() {
      if (navigateState.isSearchResult) {
        return "Search";
      }

      return this.tab?.name || "All tracks";
    },
  },
});

interface PlayerState {
  audioList: AudioItem[] | undefined;
  prevAudioList: AudioItem[] | undefined;
  selectedAudio: AudioItem | undefined;
  isPlaying: boolean;
  isScrobbled: boolean;
  isMuted: boolean;
  sliderVolume: number;
  playingTime: number;
  scrobbleMeta: ScrobbleMeta | undefined;
  get prevAudio(): AudioItem | undefined;
  get hasPrevAudio(): boolean;
  get nextAudio(): AudioItem | undefined;
  get hasNextAudio(): boolean;
  get selectedAudioIdx(): number;
  get volume(): number;
  get computedAudioTitle(): string;
  get computedAudioArtists(): Artist[];
  get computedAudioDuration(): number;
  get fullAudioName(): string | undefined;
}

export const playerState = $state<PlayerState>({
  audioList: undefined,
  prevAudioList: undefined,
  selectedAudio: undefined,
  isPlaying: false,
  isScrobbled: false,
  isMuted: false,
  sliderVolume: 5,
  playingTime: 0,
  scrobbleMeta: undefined,
  get selectedAudioIdx() {
    return (
      this.audioList?.findIndex(
        (audioItem: AudioItem) => audioItem.id === this.selectedAudio?.id,
      ) ?? 0
    );
  },
  get prevAudio() {
    if (!this.selectedAudioIdx) {
      return undefined;
    }

    return this.audioList?.at(this.selectedAudioIdx - 1);
  },
  get hasPrevAudio() {
    return this.selectedAudioIdx > 0;
  },
  get nextAudio() {
    return this.audioList?.at(this.selectedAudioIdx + 1);
  },
  get hasNextAudio() {
    return this.nextAudio !== undefined;
  },
  get volume() {
    return this.sliderVolume / 100;
  },
  get computedAudioTitle() {
    return this.selectedAudio?.title || "unnamed";
  },
  get computedAudioArtists() {
    return this.selectedAudio?.artists || [];
  },
  get computedAudioDuration() {
    return this.selectedAudio?.duration || 1;
  },
  get fullAudioName() {
    if (!this.selectedAudio) {
      return undefined;
    }

    return `${this.selectedAudio.artist} - ${this.selectedAudio.title}`;
  },
});
