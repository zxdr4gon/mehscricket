/**
 * Geometry for the approved "Night Pitch" card (Concept A). Everything is in canvas pixels on a
 * 720 × 1000 card. Shared by the canvas drawing and the tests, so the layout is defined once.
 */
export const CARD_WIDTH = 720;
export const CARD_HEIGHT = 1000;

export interface Point {
  x: number;
  y: number;
}

/** Shield outline. Coordinates match the approved mockup. */
export const SHIELD = {
  top: 130,
  left: 40,
  right: 680,
  /** Where the sides end and the point begins. */
  sideBottom: 600,
  tip: { x: 360, y: 960 },
} as const;

export const HEADER = {
  logo: { x: 48, y: 34, size: 78 },
  teamX: 150,
  teamBaseline: 86,
  /** The card-type chip, right-aligned to the right margin. */
  chip: { right: 672, top: 55, height: 37 },
} as const;

export const OVR = {
  centerX: 165,
  baseline: 292,
  fontSize: 128,
  labelBaseline: 332,
} as const;

export const PORTRAIT = {
  x: 300,
  y: 168,
  width: 200,
  height: 240,
  /** Fraction of the height where the notch starts at the sides. */
  notchAt: 0.85,
} as const;

export const NAME = {
  centerX: 360,
  baseline: 557,
  maxWidth: 560,
  maxSize: 92,
  minSize: 40,
  /** Used only when a name does not fit on one line at any size above. */
  twoLine: {
    baselines: [512, 562] as const,
    maxSize: 46,
    minSize: 32,
    spacing: 3,
  },
} as const;

export const SUBLINE = {
  baseline: 603,
  maxWidth: 560,
  size: 20,
} as const;

export const STATS = {
  left: 110,
  right: 610,
  gap: 10,
  top: 650,
  height: 122,
  labelBaseline: 673,
  valueBaseline: 728,
  barY: 752,
  barHeight: 6,
  labelSize: 15,
  valueSize: 58,
  barMin: 0,
  barMax: 99,
} as const;

/** Four equal stat cells across the row. */
export function statCells(): { key: 'BAT' | 'POW' | 'TEMPO' | 'BOWL'; x: number; width: number }[] {
  const keys = ['BAT', 'POW', 'TEMPO', 'BOWL'] as const;
  const width = (STATS.right - STATS.left - STATS.gap * (keys.length - 1)) / keys.length;
  return keys.map((key, index) => ({ key, x: STATS.left + index * (width + STATS.gap), width }));
}

/**
 * Largest font size in [min, max] at which the text fits maxWidth. Steps down one point at a time
 * from max. Returns min if nothing fits.
 */
export function fitFontSize(measureAt: (size: number) => number, maxWidth: number, max: number, min: number): number {
  for (let size = max; size > min; size -= 1) {
    if (measureAt(size) <= maxWidth) return size;
  }
  return min;
}

/** Shortens text with an ellipsis until it fits. Returns the text unchanged if it already fits. */
export function truncateToWidth(measure: (text: string) => number, text: string, maxWidth: number): string {
  if (measure(text) <= maxWidth) return text;
  let shortened = text;
  while (shortened.length > 1 && measure(`${shortened}…`) > maxWidth) {
    shortened = shortened.slice(0, -1);
  }
  return `${shortened.trimEnd()}…`;
}

/** Fill width for an attribute bar, as a fraction of the bar. Clamped to 1–99 on the scale. */
export function barFraction(value: number): number {
  const clamped = Math.min(STATS.barMax, Math.max(STATS.barMin, value));
  return clamped / STATS.barMax;
}
