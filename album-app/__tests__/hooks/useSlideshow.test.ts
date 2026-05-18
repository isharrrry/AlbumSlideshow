import { renderHook, act } from '@testing-library/react-native';
import { usePlaylistStore } from '../../src/stores/playlistStore';
import { useSlideshow } from '../../src/hooks/useSlideshow';
import { MediaItem } from '../../src/types/media';

jest.mock('../../src/stores/playlistStore', () => ({
  usePlaylistStore: jest.fn(),
}));

const mockMediaItems: MediaItem[] = [
  { id: '1', uri: 'file://1.jpg', type: 'image', width: 100, height: 100, modificationTime: 1000 },
  { id: '2', uri: 'file://2.jpg', type: 'image', width: 100, height: 100, modificationTime: 2000 },
  { id: '3', uri: 'file://3.jpg', type: 'image', width: 100, height: 100, modificationTime: 3000 },
];

const mockVideoItems: MediaItem[] = [
  { id: 'v1', uri: 'file://v1.mp4', type: 'video', width: 100, height: 100, modificationTime: 1000, duration: 5000 },
  { id: '2', uri: 'file://2.jpg', type: 'image', width: 100, height: 100, modificationTime: 2000 },
];

function setupStore(items: MediaItem[] = mockMediaItems, currentIndex = 0) {
  const next = jest.fn();
  const prev = jest.fn();
  (usePlaylistStore as unknown as jest.Mock).mockImplementation((selector: (s: unknown) => unknown) => {
    const state = { mediaItems: items, currentIndex, next, prev };
    return selector(state);
  });
  return { next, prev };
}

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useSlideshow - Happy Path', () => {
  it('initializes with IDLE state when playlist is empty', () => {
    setupStore([], 0);
    const { result } = renderHook(() =>
      useSlideshow({ switchInterval: 5, waitForVideoFinish: true, skipOnError: true }),
    );
    expect(result.current.state).toBe('IDLE');
  });

  it('transitions to PLAYING after start()', () => {
    setupStore(mockMediaItems, 0);
    const { result } = renderHook(() =>
      useSlideshow({ switchInterval: 5, waitForVideoFinish: true, skipOnError: true }),
    );
    act(() => { result.current.start(); });
    expect(result.current.state).toBe('PLAYING');
  });

  it('auto-calls next() after switch interval', () => {
    const { next } = setupStore(mockMediaItems, 0);
    const { result } = renderHook(() =>
      useSlideshow({ switchInterval: 5, waitForVideoFinish: false, skipOnError: true }),
    );
    act(() => { result.current.start(); });
    expect(next).not.toHaveBeenCalled();
    act(() => { jest.advanceTimersByTime(5000); });
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('BUG-02: continues auto-advancing after first transition (infinite loop)', () => {
    const items = [...mockMediaItems, ...mockMediaItems];
    const { next } = setupStore(items, 0);
    const { result, rerender } = renderHook(
      ({ idx }: { idx: number }) => {
        (usePlaylistStore as unknown as jest.Mock).mockImplementation((selector: (s: unknown) => unknown) => {
          const state = { mediaItems: items, currentIndex: idx, next };
          return selector(state);
        });
        return useSlideshow({ switchInterval: 3, waitForVideoFinish: false, skipOnError: true });
      },
      { initialProps: { idx: 0 } },
    );
    act(() => { result.current.start(); });
    expect(result.current.state).toBe('PLAYING');

    // First auto-advance
    act(() => { jest.advanceTimersByTime(3000); });
    expect(next).toHaveBeenCalledTimes(1);

    // Simulate that next() changed the index (rerender with new index)
    rerender({ idx: 1 });

    // Second auto-advance should happen
    act(() => { jest.advanceTimersByTime(3000); });
    expect(next).toHaveBeenCalledTimes(2);

    // Third auto-advance
    rerender({ idx: 2 });
    act(() => { jest.advanceTimersByTime(3000); });
    expect(next).toHaveBeenCalledTimes(3);
  });
});

describe('useSlideshow - Bug Path (auto-advance regression)', () => {
  it('BUG-02: does NOT stop after skipping an image', () => {
    const { next } = setupStore(mockMediaItems, 0);
    const { result, rerender } = renderHook(
      ({ idx }: { idx: number }) => {
        (usePlaylistStore as unknown as jest.Mock).mockImplementation((selector: (s: unknown) => unknown) => {
          const state = { mediaItems: mockMediaItems, currentIndex: idx, next };
          return selector(state);
        });
        return useSlideshow({ switchInterval: 3, waitForVideoFinish: false, skipOnError: true });
      },
      { initialProps: { idx: 0 } },
    );
    act(() => { result.current.start(); });

    // Skip on error
    act(() => { result.current.skip(); });
    expect(next).toHaveBeenCalledTimes(1);
    rerender({ idx: 1 });

    // Should still continue auto-advancing after skip
    act(() => { jest.advanceTimersByTime(3000); });
    expect(next).toHaveBeenCalledTimes(2);
  });

  it('BUG-02: continues after video ends when not waiting for video', () => {
    const { next } = setupStore(mockVideoItems, 0);
    const { result, rerender } = renderHook(
      ({ idx }: { idx: number }) => {
        (usePlaylistStore as unknown as jest.Mock).mockImplementation((selector: (s: unknown) => unknown) => {
          const state = { mediaItems: mockVideoItems, currentIndex: idx, next };
          return selector(state);
        });
        return useSlideshow({ switchInterval: 3, waitForVideoFinish: false, skipOnError: true });
      },
      { initialProps: { idx: 0 } },
    );
    act(() => { result.current.start(); });

    act(() => { jest.advanceTimersByTime(3000); });
    expect(next).toHaveBeenCalledTimes(1);
    rerender({ idx: 1 });

    act(() => { jest.advanceTimersByTime(3000); });
    expect(next).toHaveBeenCalledTimes(2);
  });
});

describe('useSlideshow - Edge Cases', () => {
  it('does not auto-switch when paused', () => {
    const { next } = setupStore(mockMediaItems, 0);
    const { result } = renderHook(() =>
      useSlideshow({ switchInterval: 5, waitForVideoFinish: false, skipOnError: true }),
    );
    act(() => { result.current.start(); });
    act(() => { result.current.pause(); });
    act(() => { jest.advanceTimersByTime(5000); });
    expect(next).not.toHaveBeenCalled();
  });

  it('resume() restarts auto-switching', () => {
    const { next } = setupStore(mockMediaItems, 0);
    const { result } = renderHook(() =>
      useSlideshow({ switchInterval: 5, waitForVideoFinish: false, skipOnError: true }),
    );
    act(() => { result.current.start(); });
    act(() => { result.current.pause(); });
    act(() => { result.current.resume(); });
    act(() => { jest.advanceTimersByTime(5000); });
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('stop() cleans up and does not continue', () => {
    const { next } = setupStore(mockMediaItems, 0);
    const { result } = renderHook(() =>
      useSlideshow({ switchInterval: 5, waitForVideoFinish: false, skipOnError: true }),
    );
    act(() => { result.current.start(); });
    act(() => { result.current.stop(); });
    act(() => { jest.advanceTimersByTime(5000); });
    expect(next).not.toHaveBeenCalled();
  });

  it('video waiting mode suspends auto-advance', () => {
    const { next } = setupStore(mockVideoItems, 0);
    const { result } = renderHook(() =>
      useSlideshow({ switchInterval: 3, waitForVideoFinish: true, skipOnError: true }),
    );
    act(() => { result.current.start(); });
    expect(result.current.isVideoWaiting).toBe(true);
    act(() => { jest.advanceTimersByTime(3000); });
    expect(next).not.toHaveBeenCalled();
  });

  it('onVideoEnd advances and continues auto-advancing', () => {
    const { next } = setupStore(mockVideoItems, 0);
    const { result, rerender } = renderHook(
      ({ idx }: { idx: number }) => {
        (usePlaylistStore as unknown as jest.Mock).mockImplementation((selector: (s: unknown) => unknown) => {
          const state = { mediaItems: mockVideoItems, currentIndex: idx, next };
          return selector(state);
        });
        return useSlideshow({ switchInterval: 3, waitForVideoFinish: true, skipOnError: true });
      },
      { initialProps: { idx: 0 } },
    );
    act(() => { result.current.start(); });
    expect(result.current.isVideoWaiting).toBe(true);

    act(() => { result.current.onVideoEnd(); });
    expect(next).toHaveBeenCalledTimes(1);
    rerender({ idx: 1 });

    // After video ends, next item is an image - should auto-advance
    act(() => { jest.advanceTimersByTime(3000); });
    expect(next).toHaveBeenCalledTimes(2);
  });

  it('single item playlist loops endlessly', () => {
    const singleItem = [mockMediaItems[0]];
    const next = jest.fn();
    (usePlaylistStore as unknown as jest.Mock).mockImplementation((selector: (s: unknown) => unknown) => {
      const state = { mediaItems: singleItem, currentIndex: 0, next };
      return selector(state);
    });

    const { result } = renderHook(() =>
      useSlideshow({ switchInterval: 3, waitForVideoFinish: false, skipOnError: true }),
    );
    act(() => { result.current.start(); });

    act(() => { jest.advanceTimersByTime(3000); });
    expect(next).toHaveBeenCalled();
  });
});
