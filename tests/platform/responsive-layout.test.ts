import { expect, test } from '@jest/globals';
import { gridLayout } from '../../lib/theme/layout';

test('PLATFORM: grids fit narrow, portrait, landscape and tablet widths at large text scales', () => {
  for (const width of [280, 320, 390, 430, 640, 844, 1024, 1440]) for (const fontScale of [1, 1.3, 2]) {
    const { columns, cardWidth } = gridLayout(width, fontScale);
    expect(cardWidth * columns + (columns - 1) * 14).toBeCloseTo(Math.min(width, 1200) - 40);
    expect(cardWidth).toBeGreaterThan(0); expect(columns).toBeLessThanOrEqual(2);
  }
  expect(gridLayout(390).columns).toBe(2);
  expect(gridLayout(320).columns).toBe(2);
  expect(gridLayout(390, 2).columns).toBe(1);
});
