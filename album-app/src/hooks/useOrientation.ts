import { useCallback } from 'react';
import { Platform } from 'react-native';
import { DisplayAngle } from '../types/settings';

export function useOrientation() {
  const lock = useCallback(async (angle: DisplayAngle) => {
    if (Platform.OS === 'web') return;
    const ScreenOrientation = require('expo-screen-orientation');
    switch (angle) {
      case DisplayAngle.Portrait:
        await ScreenOrientation.lockAsync(
          ScreenOrientation.OrientationLock.PORTRAIT_UP,
        );
        break;
      case DisplayAngle.Landscape:
        await ScreenOrientation.lockAsync(
          ScreenOrientation.OrientationLock.LANDSCAPE,
        );
        break;
      case DisplayAngle.Auto:
      default:
        await ScreenOrientation.unlockAsync();
        break;
    }
  }, []);

  return { lock };
}
