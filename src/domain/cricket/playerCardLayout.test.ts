import { describe, expect, it } from 'vitest';
import { barFraction, CARD_HEIGHT, CARD_WIDTH, fitFontSize, NAME, statCells, STATS, truncateToWidth } from './playerCardLayout';

describe('card size', () => {
  it('is 720 × 1000 pixels', () => {
    expect([CARD_WIDTH, CARD_HEIGHT]).toEqual([720, 1000]);
  });
});

describe('fitFontSize', () => {
  // A stand-in measure: each size point adds 10 pixels of width per character.
  const width = (size: number) => size * 10;

  it('returns the largest size that fits', () => {
    expect(fitFontSize(width, 500, 92, 40)).toBe(50);
  });

  it('returns the maximum when it already fits', () => {
    expect(fitFontSize(width, 2000, 92, 40)).toBe(92);
  });

  it('never goes below the minimum', () => {
    expect(fitFontSize(width, 10, NAME.maxSize, NAME.minSize)).toBe(NAME.minSize);
  });
});

describe('truncateToWidth', () => {
  const measure = (text: string) => text.length * 10;

  it('leaves text that already fits unchanged', () => {
    expect(truncateToWidth(measure, 'ZAIN', 100)).toBe('ZAIN');
  });

  it('shortens with an ellipsis so the result fits', () => {
    const result = truncateToWidth(measure, 'ABDUL RAHMAN SMITH', 120);
    expect(result.endsWith('…')).toBe(true);
    expect(measure(result)).toBeLessThanOrEqual(120);
  });
});

describe('stat cells', () => {
  const cells = statCells();

  it('lays out BAT, POW, TEMPO and BOWL in order', () => {
    expect(cells.map((c) => c.key)).toEqual(['BAT', 'POW', 'TEMPO', 'BOWL']);
  });

  it('fits inside the stat row without overlap', () => {
    expect(cells[0].x).toBe(STATS.left);
    const last = cells[cells.length - 1];
    expect(last.x + last.width).toBeCloseTo(STATS.right, 6);
    for (let i = 1; i < cells.length; i += 1) {
      expect(cells[i].x).toBeGreaterThanOrEqual(cells[i - 1].x + cells[i - 1].width);
    }
  });
});

describe('barFraction', () => {
  it('maps the 1–99 scale to a fraction and clamps out-of-range values', () => {
    expect(barFraction(99)).toBe(1);
    expect(barFraction(50)).toBeCloseTo(50 / 99, 6);
    expect(barFraction(150)).toBe(1);
    expect(barFraction(-5)).toBe(0);
  });
});
