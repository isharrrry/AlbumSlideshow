import { create } from 'zustand';
import { MediaItem } from '../types/media';

interface PlaylistState {
  mediaItems: MediaItem[];
  currentIndex: number;
  setMediaItems: (items: MediaItem[]) => void;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  reset: () => void;
}

export const usePlaylistStore = create<PlaylistState>((set) => ({
  mediaItems: [],
  currentIndex: 0,
  setMediaItems: (items) => set({ mediaItems: items, currentIndex: 0 }),
  next: () =>
    set((state) => ({
      currentIndex:
        state.mediaItems.length === 0
          ? 0
          : (state.currentIndex + 1) % state.mediaItems.length,
    })),
  prev: () =>
    set((state) => ({
      currentIndex:
        state.mediaItems.length === 0
          ? 0
          : (state.currentIndex - 1 + state.mediaItems.length) %
            state.mediaItems.length,
    })),
  goTo: (index) => set({ currentIndex: index }),
  reset: () => set({ mediaItems: [], currentIndex: 0 }),
}));
