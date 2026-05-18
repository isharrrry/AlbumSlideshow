import { BorderColorParser } from '../../src/services/BorderColorParser';

describe('BorderColorParser (表格驱动, 9 用例)', () => {
  test.each([
    { desc: '精确匹配 0 点', config: '0:#ff0000\n12:#00ff00', hour: 0, expected: '#ff0000' },
    { desc: '继承 0 点 (3h)', config: '0:#ff0000\n12:#00ff00', hour: 3, expected: '#ff0000' },
    { desc: '继承 0 点 (11h)', config: '0:#ff0000\n12:#00ff00', hour: 11, expected: '#ff0000' },
    { desc: '精确匹配 12 点', config: '0:#ff0000\n12:#00ff00', hour: 12, expected: '#00ff00' },
    { desc: '继承 12 点 (23h)', config: '0:#ff0000\n12:#00ff00', hour: 23, expected: '#00ff00' },
    { desc: '全天默认', config: '0:#ffffff', hour: 15, expected: '#ffffff' },
    { desc: '跨天继承 (6点, 3h)', config: '6:#ffff00', hour: 3, expected: '#ffff00' },
    { desc: '空配置 Fallback', config: '', hour: 10, expected: '#ffffff' },
    { desc: '非法行忽略', config: 'abc:#123\n0:#ff0000', hour: 0, expected: '#ff0000' },
  ])(
    '$desc: hour=$hour → $expected',
    ({ config, hour, expected }: { config: string; hour: number; expected: string }) => {
      const parser = new BorderColorParser(config);
      expect(parser.getColorForHour(hour)).toBe(expected);
    },
  );
});
