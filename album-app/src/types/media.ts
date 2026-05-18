export type MediaType = 'image' | 'video';

export interface MediaItem {
  id: string;
  uri: string;
  type: MediaType;
  width: number;
  height: number;
  modificationTime: number;
  duration?: number;
  albumId?: string;
}
