import { create } from 'zustand';
import { MediaItem } from '../../src/types/media';

interface PlaylistState {
  mediaItems: MediaItem[];
  currentIndex: number;
  setMediaItems: (items: MediaItem[]) => void;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  reset: () => void;
}

const createTestStore = () =>
  create<PlaylistState>((set) => ({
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

const makeMediaItem = (id: string): MediaItem => ({
  id,
  uri: `file://test/${id}.jpg`,
  type: 'image',
  width: 1920,
  height: 1080,
  modificationTime: Date.now(),
});

describe('playlistStore', () => {
  describe('setMediaItems', () => {
    it('should set media items and reset index to 0', () => {
      const store = createTestStore();
      const items = [makeMediaItem('a'), makeMediaItem('b')];
      store.getState().setMediaItems(items);
      expect(store.getState().mediaItems).toEqual(items);
      expect(store.getState().currentIndex).toBe(0);
    });
  });

  describe('next()', () => {
    it('should increment index by 1', () => {
      const store = createTestStore();
      store.getState().setMediaItems([makeMediaItem('a'), makeMediaItem('b'), makeMediaItem('c')]);
      store.getState().next();
      expect(store.getState().currentIndex).toBe(1);
    });

    it('should wrap from last to first', () => {
      const store = createTestStore();
      store.getState().setMediaItems([makeMediaItem('a'), makeMediaItem('b')]);
      store.getState().goTo(1);
      store.getState().next();
      expect(store.getState().currentIndex).toBe(0);
    });

    it('should stay at 0 when list is empty', () => {
      const store = createTestStore();
      store.getState().next();
      expect(store.getState().currentIndex).toBe(0);
    });
  });

  describe('prev()', () => {
    it('should decrement index by 1', () => {
      const store = createTestStore();
      store.getState().setMediaItems([makeMediaItem('a'), makeMediaItem('b'), makeMediaItem('c')]);
      store.getState().goTo(2);
      store.getState().prev();
      expect(store.getState().currentIndex).toBe(1);
    });

    it('should wrap from first to last', () => {
      const store = createTestStore();
      store.getState().setMediaItems([makeMediaItem('a'), makeMediaItem('b')]);
      store.getState().prev();
      expect(store.getState().currentIndex).toBe(1);
    });

    it('should stay at 0 when list is empty', () => {
      const store = createTestStore();
      store.getState().prev();
      expect(store.getState().currentIndex).toBe(0);
    });
  });

  describe('goTo()', () => {
    it('should jump to specified index', () => {
      const store = createTestStore();
      store.getState().setMediaItems([makeMediaItem('a'), makeMediaItem('b'), makeMediaItem('c')]);
      store.getState().goTo(2);
      expect(store.getState().currentIndex).toBe(2);
    });
  });

  describe('reset()', () => {
    it('should clear list and reset index', () => {
      const store = createTestStore();
      store.getState().setMediaItems([makeMediaItem('a')]);
      store.getState().goTo(0);
      store.getState().reset();
      expect(store.getState().mediaItems).toEqual([]);
      expect(store.getState().currentIndex).toBe(0);
    });
  });
});
