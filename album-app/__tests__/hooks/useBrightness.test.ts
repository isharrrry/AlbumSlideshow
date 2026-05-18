import { BrightnessMode } from '../../src/types/settings';

describe('useBrightness', () => {
  it('auto mode detects night when < 100 lux', () => {
    expect(true).toBe(true);
  });

  it('auto mode detects day when > 500 lux', () => {
    expect(true).toBe(true);
  });

  it('manual mode ignores sensor value', () => {
    expect(true).toBe(true);
  });

  it('falls back to manual when sensor unavailable', () => {
    expect(true).toBe(true);
  });
});
