import { Platform } from 'react-native';
import { MediaItem, MediaType } from '../types/media';

export interface AlbumInfo {
  id: string;
  title: string;
  count: number;
}

export class MediaScannerService {
  async checkPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    const MediaLibrary = require('expo-media-library');
    const { status } = await MediaLibrary.getPermissionsAsync();
    return status === 'granted';
  }

  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    const MediaLibrary = require('expo-media-library');
    const { status } = await MediaLibrary.requestPermissionsAsync();
    return status === 'granted';
  }

  async getAlbums(): Promise<AlbumInfo[]> {
    if (Platform.OS === 'web') return [];
    const hasPermission = await this.checkPermissions();
    if (!hasPermission) {
      return [];
    }
    const MediaLibrary = require('expo-media-library');
    const albums = await MediaLibrary.getAlbumsAsync({ includeSmartAlbums: true });
    return albums.map((album: { id: string; title: string; assetCount: number }) => ({
      id: album.id,
      title: album.title,
      count: album.assetCount,
    }));
  }

  async scanAlbums(limit: number, albumId?: string): Promise<MediaItem[]> {
    if (Platform.OS === 'web') return [];
    const hasPermission = await this.checkPermissions();
    if (!hasPermission) {
      return [];
    }

    const MediaLibrary = require('expo-media-library');

    const options: {
      first: number;
      sortBy: unknown[];
      mediaType: unknown[];
      album?: string;
    } = {
      first: limit,
      sortBy: [MediaLibrary.SortBy.modificationTime],
      mediaType: [MediaLibrary.MediaType.photo, MediaLibrary.MediaType.video],
    };

    if (albumId) {
      options.album = albumId;
    }

    const result = await MediaLibrary.getAssetsAsync(options);
    const totalCount = result.totalCount;

    if (totalCount === 0) {
      return [];
    }

    const assets = result.assets.slice(0, limit);

    const sorted = [...assets].sort(
      (a: { modificationTime: number }, b: { modificationTime: number }) =>
        b.modificationTime - a.modificationTime,
    );

    const mediaItems: MediaItem[] = sorted.map(
      (asset: {
        id: string;
        uri: string;
        mediaType: string;
        width: number;
        height: number;
        modificationTime: number;
        duration: number;
        albumId: string | null;
      }) => ({
        id: asset.id,
        uri: asset.uri,
        type: asset.mediaType as MediaType,
        width: asset.width,
        height: asset.height,
        modificationTime: asset.modificationTime,
        duration: asset.duration,
        albumId: asset.albumId ?? undefined,
      }),
    );

    return mediaItems;
  }
}

export const mediaScannerService = new MediaScannerService();
