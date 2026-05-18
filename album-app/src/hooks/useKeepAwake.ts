import { useEffect } from 'react';
import { Platform } from 'react-native';

export function useKeepAwake() {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const mod = require('expo-keep-awake');
    mod.activateKeepAwakeAsync();
    return () => {
      mod.deactivateKeepAwake();
    };
  }, []);
}
