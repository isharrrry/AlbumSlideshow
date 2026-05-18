import React from 'react';
import { render } from '@testing-library/react-native';

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}));

jest.mock('../../src/services/MediaScanner', () => ({
  mediaScannerService: {
    getAlbums: jest.fn(() => Promise.resolve([])),
  },
}));

import { SettingsScreen } from '../../src/screens/SettingsScreen';

// RN components are mocked as strings (e.g. 'TextInput', 'Pressable')
// UNSAFE_getAllByType expects ComponentType but mocks are strings.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getAllByMockType(result: ReturnType<typeof render>, type: string) {
  return (result.UNSAFE_getAllByType as (t: unknown) => Array<Record<string, unknown>>)(type);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function queryAllByMockType(result: ReturnType<typeof render>, type: string) {
  return (result.UNSAFE_queryAllByType as (t: unknown) => Array<Record<string, unknown>>)(type);
}

describe('SettingsScreen - 数值输入应使用 TextInput 替代滑块', () => {
  it('Happy Path: 所有可见数值设置项应使用 TextInput', () => {
    const result = render(React.createElement(SettingsScreen));
    const textInputs = getAllByMockType(result, 'TextInput');
    const numericInputs = textInputs.filter(
      (n) => n.props && (n.props as Record<string, unknown>).keyboardType === 'numeric'
    );
    // 8 always-visible: playlistCount, switchInterval, timeMargin,
    // timeFontSize, videoVolume, nightStartHour, nightEndHour, borderWidth
    // 2 conditional: dayBrightnessValue, nightBrightnessValue (default hidden)
    expect(numericInputs.length).toBe(8);
  });

  it('Bug Path: 设置页面不应存在滑块轨道 Pressable', () => {
    const result = render(React.createElement(SettingsScreen));
    const pressables = queryAllByMockType(result, 'Pressable');
    // After fix: no Pressable should use track-like styles (height + backgroundColor)
    const trackPressables = pressables.filter((n) => {
      if (!n.props) return false;
      const style = (n.props as Record<string, unknown>).style as Record<string, unknown> | undefined;
      return style && typeof style === 'object' && 'height' in style && 'backgroundColor' in style;
    });
    expect(trackPressables.length).toBe(0);
  });

  it('Edge/Boundary: 默认播放数量应为 20', () => {
    const result = render(React.createElement(SettingsScreen));
    const textInputs = getAllByMockType(result, 'TextInput');
    const playlistInput = textInputs.find(
      (n) =>
        n.props &&
        (n.props as Record<string, unknown>).keyboardType === 'numeric' &&
        String((n.props as Record<string, unknown>).value) === '20'
    );
    expect(playlistInput).toBeDefined();
  });

  it('Edge/Boundary: 默认切换间隔应为 5', () => {
    const result = render(React.createElement(SettingsScreen));
    const textInputs = getAllByMockType(result, 'TextInput');
    const switchInput = textInputs.find(
      (n) =>
        n.props &&
        (n.props as Record<string, unknown>).keyboardType === 'numeric' &&
        String((n.props as Record<string, unknown>).value) === '5'
    );
    expect(switchInput).toBeDefined();
  });
});
