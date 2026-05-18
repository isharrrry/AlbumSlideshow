import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppSettings,
  DEFAULT_SETTINGS,
} from '../types/settings';

interface SettingsState {
  settings: AppSettings;
  update: (partial: Partial<AppSettings>) => void;
  reset: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      update: (partial) =>
        set((state) => ({
          settings: { ...state.settings, ...partial },
        })),
      reset: () => set({ settings: DEFAULT_SETTINGS }),
    }),
    {
      name: 'app-settings',
      storage: createJSONStorage(() => AsyncStorage),
      merge: (persistedState: unknown, currentState: SettingsState) => ({
        ...currentState,
        ...(persistedState as Record<string, unknown>),
        settings: {
          ...DEFAULT_SETTINGS,
          ...((persistedState as Record<string, unknown>)?.settings as Partial<AppSettings>),
        },
      }),
    },
  ),
);
