export enum AnimationStyle {
  SmallToBig = 'smallToBig',
  BigToSmall = 'bigToSmall',
  LeftToRight = 'leftToRight',
  RightToLeft = 'rightToLeft',
  ZFlow = 'zFlow',
  Random = 'random',
}

export type AnimationConfig = {
  initialScale?: number;
  targetScale?: number;
  initialTranslateX?: number;
  duration: number;
  easing: 'easeInOut';
};
