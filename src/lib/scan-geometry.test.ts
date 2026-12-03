import { describe, expect, it } from 'vitest';
import { validCorners, scanDimensions, ID_SIZE, printPixels, layoutIdSheet } from './scan-geometry';
describe('scan print geometry', () => {
  it('rejects crossed or collapsed crop corners', () => {
    expect(validCorners([{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 0 }, { x: 0, y: 1 }])).toBe(false);
    expect(validCorners([{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }])).toBe(false);
  });
  it('preserves manual crop size without stretching the document', () => {
    const corners = [{ x: .1, y: .1 }, { x: .9, y: .1 }, { x: .9, y: .9 }, { x: .1, y: .9 }] as const;
    expect(scanDimensions([...corners], 1000, 500)).toEqual({ width: 800, height: 400 });
    expect(validCorners([...corners])).toBe(true);
  });
  it('renders both ID sides using the same physical card preset', () => {
    expect(printPixels(ID_SIZE.width)).toBe(1011);
    expect(printPixels(ID_SIZE.height)).toBe(638);
    expect(printPixels(210)).toBe(2480);
  });
  it('keeps NID front and back together at the configured card size', () => {
    const result = layoutIdSheet({ pageWidth: 210, pageHeight: 297, cardWidth: ID_SIZE.width, cardHeight: ID_SIZE.height, copies: 2, gap: 4, top: 15, left: 15, center: true });
    expect(result.omittedCopies).toBe(0);
    expect(result.sideBySide).toBe(true);
    expect(result.placements.map(item => [item.side, item.copy, item.x, item.y])).toEqual([
      ['front', 1, 17.4, 15], ['back', 1, 107, 15],
      ['front', 2, 17.4, 72.98], ['back', 2, 107, 72.98],
    ]);
    for (const item of result.placements) {
      expect(item.x + item.width).toBeLessThanOrEqual(210 - 15);
      expect(item.y + item.height).toBeLessThanOrEqual(297 - 15);
    }
  });
  it('reports whole NID pairs that do not fit on the A4 sheet', () => {
    const result = layoutIdSheet({ pageWidth: 210, pageHeight: 297, cardWidth: ID_SIZE.width, cardHeight: ID_SIZE.height, copies: 5, gap: 4, top: 15, left: 15, center: true });
    expect(result.placements).toHaveLength(8);
    expect(result.omittedCopies).toBe(1);
  });
});