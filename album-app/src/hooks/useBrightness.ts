import { useEffect, useRef, useCallback, useState } from 'react';
import { Platform } from 'react-native';
import { BrightnessMode } from '../types/settings';

interface UseBrightnessOptions {
  dayMode: BrightnessMode;
  dayValue: number;
  nightMode: BrightnessMode;
  nightValue: number;
}

const NIGHT_LUX_THRESHOLD = 100;
const DAY_LUX_THRESHOLD = 500;

export function useBrightness(options: UseBrightnessOptions) {
  const { dayMode, dayValue, nightMode, nightValue } = options;
  const [sensorAvailable, setSensorAvailable] = useState(false);
  const sensorSubscription = useRef<{ remove: () => void } | null>(null);

  const setBrightness = useCallback(async (value: number) => {
    if (Platform.OS === 'web') return;
    try {
      const Brightness = require('expo-brightness');
      await Brightness.setBrightnessAsync(value / 100);
    } catch {}
  }, []);

  const applyBrightness = useCallback(
    (isNight: boolean) => {
      if (isNight) {
        if (nightMode === BrightnessMode.Manual) {
          setBrightness(nightValue);
        }
      } else {
        if (dayMode === BrightnessMode.Manual) {
          setBrightness(dayValue);
        }
      }
    },
    [dayMode, dayValue, nightMode, nightValue, setBrightness],
  );

  useEffect(() => {
    if (Platform.OS === 'web') return;

    const checkSensor = async () => {
      const { LightSensor } = require('expo-sensors');
      const available = await LightSensor.isAvailableAsync();
      setSensorAvailable(available);

      if (
        (dayMode === BrightnessMode.Auto || nightMode === BrightnessMode.Auto) &&
        available
      ) {
        sensorSubscription.current = LightSensor.addListener((data: { illuminance: number }) => {
          const isNight = data.illuminance < NIGHT_LUX_THRESHOLD;
          applyBrightness(isNight);
        });
      } else {
        applyBrightness(false);
      }
    };

    checkSensor();

    return () => {
      sensorSubscription.current?.remove();
    };
  }, [dayMode, nightMode, applyBrightness]);

  return { sensorAvailable };
}
