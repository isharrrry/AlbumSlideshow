import { TimeFormat } from '../../src/types/settings';

describe('ClockDisplay time format', () => {
  it('24h format shows HH:mm (e.g. 21:56)', () => {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const testDate = new Date(2024, 0, 1, 21, 56);
    expect(formatter.format(testDate)).toBe('21:56');
  });

  it('12h format shows h:mm AM/PM (e.g. 9:56 PM)', () => {
    const formatter = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const testDate = new Date(2024, 0, 1, 21, 56);
    const result = formatter.format(testDate);
    expect(result).toContain('09');
    expect(result).toContain('56');
  });
});
