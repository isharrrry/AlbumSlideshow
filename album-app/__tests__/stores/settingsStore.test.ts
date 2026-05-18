import { DEFAULT_SETTINGS, AppSettings } from '../../src/types/settings';

const STORAGE_KEY = 'app-settings';

let storedValue: string | null = null;

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn((_key: string, value: string) => {
    storedValue = value;
    return Promise.resolve();
  }),
  getItem: jest.fn((_key: string) => Promise.resolve(storedValue)),
  removeItem: jest.fn(() => {
    storedValue = null;
    return Promise.resolve();
  }),
  clear: jest.fn(() => {
    storedValue = null;
    return Promise.resolve();
  }),
}));

import { useSettingsStore } from '../../src/stores/settingsStore';

const wait = (ms = 50) => new Promise((r) => setTimeout(r, ms));

async function resetAndHydrate() {
  storedValue = null;
  useSettingsStore.getState().reset();
  await useSettingsStore.persist.rehydrate();
  await wait();
}

async function setStoredAndRehydrate(partial: Partial<AppSettings>) {
  storedValue = JSON.stringify({
    state: { settings: partial },
    version: 0,
  });
  await useSettingsStore.persist.rehydrate();
  await wait();
}

describe('settingsStore', () => {
  afterEach(async () => {
    storedValue = null;
  });

  it('Happy Path: no stored data → uses DEFAULT_SETTINGS', async () => {
    await resetAndHydrate();
    const { settings } = useSettingsStore.getState();

    expect(settings.playlistCount).toBe(20);
    expect(settings.switchInterval).toBe(5);
    expect(settings.timeMargin).toBe(16);
    expect(settings.timeFont).toBe('System');
    expect(settings.timeFontSize).toBe(80);
    expect(settings.fullscreen).toBe(true);
    expect(settings.videoPlay).toBe(true);
    expect(settings.videoVolume).toBe(50);
    expect(settings.dayBrightnessValue).toBe(50);
    expect(settings.nightBrightnessValue).toBe(30);
    expect(settings.nightStartHour).toBe(20);
    expect(settings.nightEndHour).toBe(6);
    expect(settings.borderWidth).toBe(2);
    expect(settings.borderColorConfig).toBe('0:#ffffff');
    expect(settings.playlistSourceAlbumId).toBeNull();
  });

  it('Bug Path: stored data with only one field → all other fields fall back to defaults', async () => {
    await setStoredAndRehydrate({ playlistCount: 30 } as AppSettings);

    const { settings } = useSettingsStore.getState();

    expect(settings.playlistCount).toBe(30);
    expect(settings.switchInterval).toBe(5);
    expect(settings.timeMargin).toBe(16);
    expect(settings.videoVolume).toBe(50);
    expect(settings.borderWidth).toBe(2);
    expect(settings.fullscreen).toBe(true);
    expect(settings.videoPlay).toBe(true);
    expect(settings.nightStartHour).toBe(20);
    expect(settings.nightEndHour).toBe(6);
    expect(settings.borderColorConfig).toBe('0:#ffffff');
    expect(settings.timeFormat).toBeDefined();
    expect(settings.timeAlignment).toBeDefined();
    expect(settings.displayAngle).toBeDefined();
  });

  it('Bug Path: stored data with null settings → falls back to all defaults', async () => {
    storedValue = JSON.stringify({
      state: { settings: null },
      version: 0,
    });
    await useSettingsStore.persist.rehydrate();
    await wait();

    const { settings } = useSettingsStore.getState();

    expect(settings.playlistCount).toBe(20);
    expect(settings.switchInterval).toBe(5);
    expect(settings.timeMargin).toBe(16);
    expect(settings.videoVolume).toBe(50);
    expect(settings.borderWidth).toBe(2);
  });

  it('update(partial) applies partial settings', () => {
    useSettingsStore.setState({ settings: DEFAULT_SETTINGS });
    useSettingsStore.getState().update({ playlistCount: 42 });
    expect(useSettingsStore.getState().settings.playlistCount).toBe(42);
  });

  it('update(partial) preserves other fields', () => {
    useSettingsStore.setState({ settings: DEFAULT_SETTINGS });
    useSettingsStore.getState().update({ playlistCount: 99 });
    const { settings } = useSettingsStore.getState();
    expect(settings.playlistCount).toBe(99);
    expect(settings.switchInterval).toBe(5);
    expect(settings.timeMargin).toBe(16);
  });

  it('reset() restores all default values', () => {
    useSettingsStore.setState({ settings: DEFAULT_SETTINGS });
    useSettingsStore.getState().update({ playlistCount: 99, switchInterval: 30 });
    useSettingsStore.getState().reset();
    const { settings } = useSettingsStore.getState();
    expect(settings.playlistCount).toBe(20);
    expect(settings.switchInterval).toBe(5);
  });
});
