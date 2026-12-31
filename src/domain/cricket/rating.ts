/**
 * Player rating model (docs/15-rating-system.md, approved 2026-12-30).
 *
 * Four attributes (BAT, POW, TEMPO, BOWL) on a 1–99 scale, and an overall rating (OVR) that
 * depends only on the chosen card type. Missing data is set to the baseline of 40. A genuine zero
 * is evidence. Invalid or inconsistent data is set to the baseline and recorded as an internal flag;
 * flags are never shown to visitors.
 */

export const BASELINE = 40;

export const CARD_TYPES = ['All-Rounder', 'Batter', 'Bowler'] as const;
export type CardType = (typeof CARD_TYPES)[number];
export const DEFAULT_CARD_TYPE: CardType = 'All-Rounder';

export type AttributeKey = 'BAT' | 'POW' | 'TEMPO' | 'BOWL';

/** Integer weights for each card type. Each row sums to 100. */
export const OVR_WEIGHTS: Record<CardType, Record<AttributeKey, number>> = {
  'All-Rounder': { BAT: 30, POW: 15, TEMPO: 20, BOWL: 35 },
  Batter: { BAT: 40, POW: 25, TEMPO: 25, BOWL: 10 },
  Bowler: { BAT: 10, POW: 10, TEMPO: 10, BOWL: 70 },
};

/**
 * Frozen club scale (v1). Medians map to 40; sigma = IQR ÷ 1.349. `k` is the shrinkage constant in
 * the input's own sample unit (dismissals, balls, or overs).
 */
export const SCALE = {
  BAT: { median: 7.0, sigma: 8.06, k: 10 },
  TEMPO: { median: 78.57, sigma: 32.43, k: 60 },
  POW: { median: 3.57, sigma: 2.2, k: 120 },
  WRATE: { median: 10.0, sigma: 2.77, k: 120 },
  ECON: { median: 6.53, sigma: 2.19, k: 20 },
};

type ScaleKey = keyof typeof SCALE;

/** Economy is the only attribute where a lower value is better. */
const LOWER_IS_BETTER: ReadonlySet<ScaleKey> = new Set<ScaleKey>(['ECON']);

/** Curve constants: exactly 40 at the median, 90 at +2 sigma (z-logistic). */
const CURVE_A = Math.log((39 / 98) / (1 - 39 / 98));
const CURVE_B = (Math.log((89 / 98) / (1 - 89 / 98)) - CURVE_A) / 2;

/** Largest mismatch allowed between a sheet S/R and Runs ÷ Balls × 100. */
const STRIKE_RATE_TOLERANCE = 0.6;
/** Largest mismatch allowed between a sheet economy and Runs ÷ Overs. */
const ECONOMY_TOLERANCE = 0.02;

export interface Attributes {
  BAT: number;
  POW: number;
  TEMPO: number;
  BOWL: number;
}

export interface RatingResult {
  /** Integer attributes (rounded half-up from the continuous values). */
  attributes: Attributes;
  /** Internal only. Never shown on the website. */
  flags: string[];
}

/** Batting figures. null means blank, "-" or unusable. Zero is a real value. */
export interface BattingFigures {
  innings: number | null;
  notOuts: number | null;
  runs: number | null;
  balls: number | null;
  strikeRate: number | null;
  average: number | null;
  sixes: number | null;
}

/** Bowling figures. `balls` is the bowled ball count (overs × 6 in cricket notation). */
export interface BowlingFigures {
  wickets: number | null;
  balls: number | null;
  runs: number | null;
  economy: number | null;
}

/** Maps a raw value to the rating-model scale. Higher is better unless the scale says otherwise. */
export function curve(value: number, key: ScaleKey): number {
  const p = SCALE[key];
  const z = LOWER_IS_BETTER.has(key) ? (p.median - value) / p.sigma : (value - p.median) / p.sigma;
  return 1 + 98 / (1 + Math.exp(-(CURVE_A + CURVE_B * z)));
}

/** Shrinks an observed value toward the club median: (n·x + k·median) ÷ (n + k). */
function shrink(value: number, sample: number, key: ScaleKey): number {
  const p = SCALE[key];
  return (sample * value + p.k * p.median) / (sample + p.k);
}

interface Component {
  value: number;
  flagged: boolean;
}

const baseline = (flagged = false): Component => ({ value: BASELINE, flagged });

/** Batting average (BAT). Average is used as recorded; Runs is used only when D = 0. */
function batComponent(f: BattingFigures): Component {
  if (f.innings === null || f.notOuts === null) return baseline();
  if (f.innings < 0 || f.notOuts < 0 || f.notOuts > f.innings) return baseline(true);
  const dismissals = f.innings - f.notOuts;
  if (dismissals >= 1) {
    if (f.average === null) return baseline(true);
    if (f.average < 0) return baseline(true);
    return { value: curve((dismissals * f.average + SCALE.BAT.k * SCALE.BAT.median) / (dismissals + SCALE.BAT.k), 'BAT'), flagged: false };
  }
  // D = 0: every innings was not out, so the Runs-based value is used.
  if (f.runs === null) return baseline();
  if (f.runs < 0) return baseline(true);
  return { value: curve((f.runs + 70) / 10, 'BAT'), flagged: false };
}

/** Strike rate (TEMPO). */
function tempoComponent(f: BattingFigures): Component {
  if (f.balls === null || f.strikeRate === null) return baseline();
  if (f.balls < 0 || f.strikeRate < 0) return baseline(true);
  if (f.balls === 0) return baseline();
  if (f.runs !== null && Math.abs((f.runs / f.balls) * 100 - f.strikeRate) > STRIKE_RATE_TOLERANCE) {
    return baseline(true);
  }
  return { value: curve(shrink(f.strikeRate, f.balls, 'TEMPO'), 'TEMPO'), flagged: false };
}

/** Sixes per 100 balls faced (POW). Sixes = 0 is evidence; a blank Sixes value is not. */
function powComponent(f: BattingFigures): Component {
  if (f.sixes === null || f.balls === null) return baseline();
  if (f.sixes < 0 || f.balls < 0) return baseline(true);
  if (f.balls === 0) return baseline();
  if (f.runs !== null && f.sixes * 6 > f.runs) return baseline(true);
  const rate = (f.sixes / f.balls) * 100;
  return { value: curve(shrink(rate, f.balls, 'POW'), 'POW'), flagged: false };
}

/** Wickets per 100 balls bowled (WRATE). */
function wrateComponent(f: BowlingFigures): Component {
  if (f.wickets !== null && f.wickets < 0) return baseline(true);
  if (f.balls === null) return baseline();
  if (f.balls < 0) return baseline(true);
  if (f.balls === 0) {
    return f.wickets !== null && f.wickets > 0 ? baseline(true) : baseline();
  }
  if (f.wickets === null) return baseline();
  const rate = (f.wickets / f.balls) * 100;
  return { value: curve(shrink(rate, f.balls, 'WRATE'), 'WRATE'), flagged: false };
}

/** Runs per over (ECON), lower is better. Overs = balls ÷ 6. */
function econComponent(f: BowlingFigures): Component {
  if (f.economy === null || f.balls === null) return baseline();
  if (f.economy < 0 || f.balls < 0) return baseline(true);
  if (f.balls === 0) return baseline();
  const overs = f.balls / 6;
  if (f.runs !== null && Math.abs(f.runs / overs - f.economy) > ECONOMY_TOLERANCE) return baseline(true);
  return { value: curve(shrink(f.economy, overs, 'ECON'), 'ECON'), flagged: false };
}

/**
 * Computes the four attributes and internal flags. Pure: depends only on the figures passed in.
 * A player with no batting figures gets BAT, POW and TEMPO at the baseline; a player with no
 * bowling figures gets BOWL at the baseline.
 */
export function rateAttributes(batting: BattingFigures | null, bowling: BowlingFigures | null): RatingResult {
  const bat = batting ? batComponent(batting) : baseline();
  const tempo = batting ? tempoComponent(batting) : baseline();
  const pow = batting ? powComponent(batting) : baseline();

  // WRATE and ECON are independent. A missing component is set to 40, and the other is still used.
  const wrate = bowling ? wrateComponent(bowling) : baseline();
  const econ = bowling ? econComponent(bowling) : baseline();
  const bowl = { value: Math.sqrt(wrate.value * econ.value), flagged: wrate.flagged || econ.flagged };

  const flagged = [
    ['BAT', bat],
    ['POW', pow],
    ['TEMPO', tempo],
    ['BOWL', bowl],
  ] as const;

  return {
    attributes: {
      BAT: roundHalfUp(bat.value),
      POW: roundHalfUp(pow.value),
      TEMPO: roundHalfUp(tempo.value),
      BOWL: roundHalfUp(bowl.value),
    },
    flags: flagged.filter(([, c]) => c.flagged).map(([key]) => `invalid:${key}`),
  };
}

export function roundHalfUp(value: number): number {
  return Math.floor(value + 0.5);
}

/** Overall rating for a card type, from integer attributes. Card type changes only this value. */
export function overall(attributes: Attributes, cardType: CardType): number {
  const weights = OVR_WEIGHTS[cardType];
  const weighted = weights.BAT * attributes.BAT + weights.POW * attributes.POW + weights.TEMPO * attributes.TEMPO + weights.BOWL * attributes.BOWL;
  return Math.floor((weighted + 50) / 100);
}
