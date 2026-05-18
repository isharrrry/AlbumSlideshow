import { BlackBorderMode } from '../../src/types/settings';
import { getResizeMode } from '../../src/utils/resizeMode';

describe('getResizeMode (表格驱动)', () => {
  const cases: Array<[BlackBorderMode, 'image' | 'video', 'cover' | 'contain' | 'stretch']> = [
    [BlackBorderMode.Cover, 'image', 'cover'],
    [BlackBorderMode.Contain, 'image', 'contain'],
    [BlackBorderMode.WidthFill, 'image', 'stretch'],
    [BlackBorderMode.HeightFill, 'image', 'stretch'],
    [BlackBorderMode.Cover, 'video', 'cover'],
    [BlackBorderMode.Contain, 'video', 'contain'],
  ];

  test.each(cases)(
    '%s + %s → %s',
    (mode, mediaType, expected) => {
      expect(getResizeMode(mode, mediaType)).toBe(expected);
    },
  );
});
