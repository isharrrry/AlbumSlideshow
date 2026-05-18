export enum TimeFormat {
  H12 = '12h',
  H24 = '24h',
}

export enum TimeAlignment {
  Top = 'top',
  Middle = 'middle',
  Bottom = 'bottom',
  Left = 'left',
  Right = 'right',
}

export enum DisplayAngle {
  Auto = 'auto',
  Portrait = 'portrait',
  Landscape = 'landscape',
}

export enum BlackBorderMode {
  Cover = 'cover',
  Contain = 'contain',
  WidthFill = 'widthFill',
  HeightFill = 'heightFill',
}

export enum AnimationStyle {
  SmallToBig = 'smallToBig',
  BigToSmall = 'bigToSmall',
  LeftToRight = 'leftToRight',
  RightToLeft = 'rightToLeft',
  ZFlow = 'zFlow',
  Random = 'random',
}

export enum BrightnessMode {
  Auto = 'auto',
  Manual = 'manual',
}

export enum TransitionStyle {
  CrossFade = 'crossFade',
  Slide = 'slide',
  None = 'none',
}

export interface AppSettings {
  playlistSourceAlbumId: string | null;
  playlistCount: number;
  timeFormat: TimeFormat;
  timeAlignment: TimeAlignment;
  timeMargin: number;
  timeFont: string;
  timeFontSize: number;
  displayAngle: DisplayAngle;
  fullscreen: boolean;
  switchInterval: number;
  animationStyle: AnimationStyle;
  transitionStyle: TransitionStyle;
  blackBorderMode: BlackBorderMode;
  videoPlay: boolean;
  videoMuted: boolean;
  videoVolume: number;
  waitForVideoFinish: boolean;
  skipOnError: boolean;
  dayBrightnessMode: BrightnessMode;
  dayBrightnessValue: number;
  nightBrightnessMode: BrightnessMode;
  nightBrightnessValue: number;
  nightStartHour: number;
  nightEndHour: number;
  borderWidth: number;
  borderColorConfig: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  playlistSourceAlbumId: null,
  playlistCount: 20,
  timeFormat: TimeFormat.H24,
  timeAlignment: TimeAlignment.Middle,
  timeMargin: 16,
  timeFont: 'System',
  timeFontSize: 80,
  displayAngle: DisplayAngle.Auto,
  fullscreen: true,
  switchInterval: 5,
  animationStyle: AnimationStyle.Random,
  transitionStyle: TransitionStyle.CrossFade,
  blackBorderMode: BlackBorderMode.Cover,
  videoPlay: true,
  videoMuted: true,
  videoVolume: 50,
  waitForVideoFinish: true,
  skipOnError: true,
  dayBrightnessMode: BrightnessMode.Auto,
  dayBrightnessValue: 50,
  nightBrightnessMode: BrightnessMode.Auto,
  nightBrightnessValue: 30,
  nightStartHour: 20,
  nightEndHour: 6,
  borderWidth: 2,
  borderColorConfig: '0:#ffffff',
};
