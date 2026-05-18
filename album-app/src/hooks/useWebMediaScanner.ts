import { useState, useCallback } from 'react';
import { MediaItem, MediaType } from '../types/media';

function createMediaItem(file: File, index: number): MediaItem {
  const isVideo = file.type.startsWith('video/');
  const isImage =
    file.type.startsWith('image/') ||
    // 常见图片扩展名
    /\.(jpg|jpeg|png|gif|bmp|webp|svg|heic|heif)$/i.test(file.name);

  return {
    id: `web-${index}-${file.name}`,
    uri: URL.createObjectURL(file),
    type: isVideo ? 'video' : isImage ? 'image' : 'image',
    width: 0,
    height: 0,
    modificationTime: file.lastModified,
    duration: undefined,
    albumId: undefined,
  };
}

const IMAGE_VIDEO_ACCEPT = 'image/*,video/*,.jpg,.jpeg,.png,.gif,.bmp,.webp,.heic,.heif,.mp4,.mov,.avi,.mkv,.webm';

export function useWebMediaScanner() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectFiles = useCallback(
    (): Promise<MediaItem[]> =>
      new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = IMAGE_VIDEO_ACCEPT;

        input.onchange = () => {
          const files = Array.from(input.files ?? []);
          if (files.length === 0) {
            resolve([]);
            return;
          }
          const items = files.map((f, i) => createMediaItem(f, i));
          resolve(items);
          input.remove();
        };

        input.oncancel = () => {
          resolve([]);
          input.remove();
        };

        input.click();
      }),
    [],
  );

  const selectFolder = useCallback(
    (): Promise<MediaItem[]> =>
      new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        (input as HTMLInputElement & { webkitdirectory?: boolean }).webkitdirectory = true;
        input.accept = IMAGE_VIDEO_ACCEPT;

        input.onchange = () => {
          const files = Array.from(input.files ?? []);
          if (files.length === 0) {
            resolve([]);
            return;
          }
          const items = files
            .filter(
              (f) =>
                f.type.startsWith('image/') ||
                f.type.startsWith('video/') ||
                /\.(jpg|jpeg|png|gif|bmp|webp|heic|heif|mp4|mov|avi|mkv|webm)$/i.test(f.name),
            )
            .map((f, i) => createMediaItem(f, i));
          resolve(items);
          input.remove();
        };

        input.oncancel = () => {
          resolve([]);
          input.remove();
        };

        input.click();
      }),
    [],
  );

  return { loading, error, selectFiles, selectFolder };
}
