import { BlackBorderMode } from '../types/settings';

export function getResizeMode(
  mode: BlackBorderMode,
  _mediaType: 'image' | 'video',
): 'cover' | 'contain' | 'stretch' {
  switch (mode) {
    case BlackBorderMode.Cover:
      return 'cover';
    case BlackBorderMode.Contain:
      return 'contain';
    case BlackBorderMode.WidthFill:
      return 'stretch';
    case BlackBorderMode.HeightFill:
      return 'stretch';
    default:
      return 'cover';
  }
}
