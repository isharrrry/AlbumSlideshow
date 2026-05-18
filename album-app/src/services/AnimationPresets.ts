import { AnimationStyle } from '../types/settings';
import type { AnimationConfig } from '../types/animation';

const NON_RANDOM_STYLES: AnimationStyle[] = [
  AnimationStyle.SmallToBig,
  AnimationStyle.BigToSmall,
  AnimationStyle.LeftToRight,
  AnimationStyle.RightToLeft,
  AnimationStyle.ZFlow,
];

export function getRandomStyle(selectedStyle: AnimationStyle, seed?: number): AnimationStyle {
  if (selectedStyle !== AnimationStyle.Random) {
    return selectedStyle;
  }
  const rng = seed ?? Math.random();
  const index = Math.floor(rng * NON_RANDOM_STYLES.length);
  return NON_RANDOM_STYLES[index];
}

export function getConfig(style: AnimationStyle): AnimationConfig {
  switch (style) {
    case AnimationStyle.SmallToBig:
      return { initialScale: 0.8, targetScale: 1, duration: 300, easing: 'easeInOut' };
    case AnimationStyle.BigToSmall:
      return { initialScale: 1.2, targetScale: 1, duration: 300, easing: 'easeInOut' };
    case AnimationStyle.LeftToRight:
      return { initialTranslateX: -1, duration: 300, easing: 'easeInOut' };
    case AnimationStyle.RightToLeft:
      return { initialTranslateX: 1, duration: 300, easing: 'easeInOut' };
    case AnimationStyle.ZFlow:
      return { initialScale: 0.9, targetScale: 1, duration: 400, easing: 'easeInOut' };
    default:
      return { duration: 300, easing: 'easeInOut' };
  }
}
