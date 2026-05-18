import { AnimationStyle } from '../../src/types/settings';
import { getRandomStyle, getConfig } from '../../src/services/AnimationPresets';

describe('AnimationPresets', () => {
  describe('getRandomStyle (表格驱动)', () => {
    const nonRandom = [
      AnimationStyle.SmallToBig,
      AnimationStyle.BigToSmall,
      AnimationStyle.LeftToRight,
      AnimationStyle.RightToLeft,
      AnimationStyle.ZFlow,
    ];

    test.each([
      [AnimationStyle.SmallToBig, 0.0, 'smallToBig'],
      [AnimationStyle.BigToSmall, 0.0, 'bigToSmall'],
      [AnimationStyle.LeftToRight, 0.0, 'leftToRight'],
    ])(
      'returns specified style when not random: %s',
      (style, _seed, expected) => {
        expect(getRandomStyle(style)).toBe(expected);
      },
    );

    test.each([
      [0.1, AnimationStyle.SmallToBig],
      [0.3, AnimationStyle.BigToSmall],
      [0.5, AnimationStyle.LeftToRight],
      [0.7, AnimationStyle.RightToLeft],
      [0.9, AnimationStyle.ZFlow],
    ])(
      'returns correct non-random style for seed %f',
      (seed, expected) => {
        expect(getRandomStyle(AnimationStyle.Random, seed)).toBe(expected);
      },
    );
  });

  describe('getConfig', () => {
    it('returns scale 0.8→1 config for SmallToBig', () => {
      const config = getConfig(AnimationStyle.SmallToBig);
      expect(config.initialScale).toBe(0.8);
      expect(config.targetScale).toBe(1);
      expect(config.duration).toBe(300);
    });

    it('returns scale 1.2→1 config for BigToSmall', () => {
      const config = getConfig(AnimationStyle.BigToSmall);
      expect(config.initialScale).toBe(1.2);
      expect(config.targetScale).toBe(1);
    });

    it('returns default config for Random', () => {
      const config = getConfig(AnimationStyle.Random);
      expect(config.duration).toBe(300);
      expect(config.easing).toBe('easeInOut');
    });
  });
});
