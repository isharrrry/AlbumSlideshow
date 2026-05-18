import { useEffect, useRef, useCallback, useState } from 'react';
import { usePlaylistStore } from '../stores/playlistStore';

export type SlideshowState = 'IDLE' | 'LOADING' | 'PLAYING' | 'PAUSED' | 'STOPPED';

interface UseSlideshowOptions {
  switchInterval: number;
  waitForVideoFinish: boolean;
  skipOnError: boolean;
}

interface UseSlideshowResult {
  state: SlideshowState;
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  skip: () => void;
  onVideoEnd: () => void;
  isVideoWaiting: boolean;
}

export function useSlideshow(options: UseSlideshowOptions): UseSlideshowResult {
  const { switchInterval, waitForVideoFinish, skipOnError } = options;
  const stateRef = useRef<SlideshowState>('IDLE');
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [state, setState] = useState<SlideshowState>('IDLE');
  const [isVideoWaiting, setIsVideoWaiting] = useState(false);

  const mediaItems = usePlaylistStore((s) => s.mediaItems);
  const currentIndex = usePlaylistStore((s) => s.currentIndex);
  const next = usePlaylistStore((s) => s.next);
  const currentItem = mediaItems[currentIndex] ?? null;

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleNext = useCallback(() => {
    clearTimer();
    if (stateRef.current !== 'PLAYING') return;
    if (mediaItems.length === 0) return;

    const isVideo = currentItem?.type === 'video';
    if (isVideo && waitForVideoFinish) {
      setIsVideoWaiting(true);
      return;
    }

    timerRef.current = setTimeout(() => {
      if (stateRef.current === 'PLAYING') {
        next();
      }
    }, switchInterval * 1000);
  }, [clearTimer, switchInterval, mediaItems.length, next, currentItem, waitForVideoFinish]);

  const start = useCallback(() => {
    if (mediaItems.length === 0) return;
    stateRef.current = 'PLAYING';
    setState('PLAYING');
    setIsVideoWaiting(false);
    scheduleNext();
  }, [mediaItems.length, scheduleNext]);

  const pause = useCallback(() => {
    stateRef.current = 'PAUSED';
    setState('PAUSED');
    clearTimer();
  }, [clearTimer]);

  const resume = useCallback(() => {
    stateRef.current = 'PLAYING';
    setState('PLAYING');
    setIsVideoWaiting(false);
    scheduleNext();
  }, [scheduleNext]);

  const stop = useCallback(() => {
    stateRef.current = 'STOPPED';
    setState('STOPPED');
    clearTimer();
  }, [clearTimer]);

  const skip = useCallback(() => {
    if (skipOnError && mediaItems.length > 0) {
      next();
    }
  }, [skipOnError, mediaItems.length, next]);

  const onVideoEnd = useCallback(() => {
    if (stateRef.current === 'PLAYING') {
      setIsVideoWaiting(false);
      next();
      scheduleNext();
    }
  }, [next, scheduleNext]);

  useEffect(() => {
    if (stateRef.current !== 'PLAYING') return;
    if (mediaItems.length === 0) return;

    const isVideo = currentItem?.type === 'video';
    if (isVideo && waitForVideoFinish) {
      clearTimer();
      setIsVideoWaiting(true);
      return;
    }

    setIsVideoWaiting(false);
    scheduleNext();
  }, [currentIndex, currentItem?.type, waitForVideoFinish, clearTimer, scheduleNext, mediaItems.length]);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  return { state, start, pause, resume, stop, skip, onVideoEnd, isVideoWaiting };
}
