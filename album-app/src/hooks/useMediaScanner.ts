import { useState, useCallback } from 'react';
import { Platform } from 'react-native';
import { MediaItem } from '../types/media';
import { mediaScannerService } from '../services/MediaScanner';
import { usePlaylistStore } from '../stores/playlistStore';

export type PermissionStatus = 'unknown' | 'granted' | 'denied' | 'web';

interface UseMediaScannerResult {
  loading: boolean;
  error: string | null;
  mediaItems: MediaItem[];
  permissionStatus: PermissionStatus;
  scan: () => Promise<void>;
}

export function useMediaScanner(limit: number, albumId?: string | null): UseMediaScannerResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>(
    Platform.OS === 'web' ? 'web' : 'unknown',
  );
  const setMediaItems = usePlaylistStore((s) => s.setMediaItems);

  const scan = useCallback(async () => {
    if (Platform.OS === 'web') {
      setMediaItems([]);
      setError('Web 端不支持相册扫描，请在 Android 设备上运行');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const hasPermission = await mediaScannerService.checkPermissions();
      if (!hasPermission) {
        setPermissionStatus('denied');
        setLoading(false);
        return;
      }
      setPermissionStatus('granted');

      const items = await mediaScannerService.scanAlbums(limit, albumId ?? undefined);
      setMediaItems(items);

      if (items.length === 0) {
        setError('相册为空');
      }
    } catch (e) {
      setError('扫描相册失败');
    } finally {
      setLoading(false);
    }
  }, [limit, albumId, setMediaItems]);

  return { loading, error, mediaItems: usePlaylistStore((s) => s.mediaItems), permissionStatus, scan };
}
