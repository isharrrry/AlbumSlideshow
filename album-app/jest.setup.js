global.__DEV__ = true;

jest.mock('react-native', () => {
  const React = require('react');
  return {
    Platform: { OS: 'android', select: (obj) => obj.android },
    StyleSheet: {
      create: (styles) => styles,
      hairlineWidth: 1,
    },
    View: 'View',
    Text: 'Text',
    Image: 'Image',
    Pressable: 'Pressable',
    ScrollView: 'ScrollView',
    Switch: 'Switch',
    TextInput: 'TextInput',
    TouchableOpacity: 'TouchableOpacity',
    StatusBar: 'StatusBar',
    BackHandler: {
      exitApp: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    },
    Dimensions: {
      get: jest.fn(() => ({ width: 360, height: 640 })),
    },
    Animated: {
      Value: jest.fn(() => ({ interpolate: jest.fn() })),
      timing: jest.fn(() => ({ start: jest.fn() })),
    },
  };
});

jest.mock('react-native-reanimated', () => ({
  default: {
    View: 'AnimatedView',
    createAnimatedComponent: (c) => c,
  },
  useSharedValue: jest.fn((val) => ({ value: val })),
  useAnimatedStyle: jest.fn(() => ({})),
  withTiming: jest.fn((val) => val),
  withSpring: jest.fn((val) => val),
  Easing: { ease: jest.fn() },
}));

jest.mock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: jest.fn(),
  deactivateKeepAwake: jest.fn(),
}));

jest.mock('expo-brightness', () => ({
  getBrightnessAsync: jest.fn(() => Promise.resolve(0.5)),
  setBrightnessAsync: jest.fn(),
  getSystemBrightnessAsync: jest.fn(() => Promise.resolve(0.5)),
  setSystemBrightnessAsync: jest.fn(),
}));

jest.mock('expo-sensors', () => ({
  LightSensor: {
    isAvailableAsync: jest.fn(() => Promise.resolve(true)),
    addListener: jest.fn(() => ({ remove: jest.fn() })),
  },
}));

jest.mock('expo-screen-orientation', () => ({
  lockAsync: jest.fn(),
  unlockAsync: jest.fn(),
}));

jest.mock('expo-av', () => ({
  Video: 'Video',
  Audio: {
    setAudioModeAsync: jest.fn(),
  },
}));
