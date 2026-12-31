import { TEAM } from '../../config/team';
import { initialsFor } from '../../domain/cricket/photos';
import type { PlayerCardModel } from '../../domain/cricket/playerCard';
import {
  barFraction,
  CARD_HEIGHT,
  CARD_WIDTH,
  fitFontSize,
  HEADER,
  NAME,
  OVR,
  PORTRAIT,
  SHIELD,
  STATS,
  statCells,
  SUBLINE,
  truncateToWidth,
} from '../../domain/cricket/playerCardLayout';

const FAMILY = '"Trebuchet MS", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

/** Palette from the approved Night Pitch concept. */
const COLOR = {
  glowTop: '#1b3d70',
  glowMid: '#0c1f3f',
  glowBottom: '#050d1e',
  stripe: 'rgba(255, 255, 255, 0.028)',
  shieldTop: '#122c55',
  shieldBottom: '#081630',
  rimLight: '#9fe4ff',
  rimMid: '#2a7fd4',
  rimPale: '#e8f3ff',
  innerDash: 'rgba(127, 216, 255, 0.25)',
  crease: 'rgba(79, 195, 255, 0.25)',
  text: '#ffffff',
  teamText: '#bcd7ff',
  accent: '#7fd8ff',
  chipBorder: '#4fc3ff',
  muted: '#9cc7f2',
  statValue: '#f5f9ff',
  statCell: 'rgba(255, 255, 255, 0.05)',
  statTop: '#4fc3ff',
  barTrack: 'rgba(255, 255, 255, 0.12)',
  barFillStart: '#2a7fd4',
  barFillEnd: '#7fe0ff',
  portraitTop: '#21498a',
  portraitBottom: '#0b1f40',
  portraitEdge: 'rgba(127, 216, 255, 0.5)',
  initials: 'rgba(255, 255, 255, 0.88)',
  glow: 'rgba(79, 195, 255, 0.45)',
} as const;

export interface CardImages {
  /** The player's photo, or null to draw the initials instead. */
  photo: HTMLImageElement | null;
  /** The team logo, or null to leave it out. */
  logo: HTMLImageElement | null;
}

function font(ctx: CanvasRenderingContext2D, weight: number, size: number): void {
  ctx.font = `${weight} ${size}px ${FAMILY}`;
}

/** Width of text drawn character by character with the given spacing between characters. */
function spacedWidth(ctx: CanvasRenderingContext2D, text: string, spacing: number): number {
  if (text.length === 0) return 0;
  return ctx.measureText(text).width + spacing * (text.length - 1);
}

/** Draws text one character at a time so a letter spacing can be applied. */
function drawSpaced(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
  align: 'left' | 'center' | 'right',
): void {
  const width = spacedWidth(ctx, text, spacing);
  let cursor = align === 'left' ? x : align === 'center' ? x - width / 2 : x - width;
  ctx.textAlign = 'left';
  for (const char of text) {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + spacing;
  }
}

function paintBackground(ctx: CanvasRenderingContext2D): void {
  const gradient = ctx.createRadialGradient(CARD_WIDTH / 2, 150, 20, CARD_WIDTH / 2, 150, 760);
  gradient.addColorStop(0, COLOR.glowTop);
  gradient.addColorStop(0.48, COLOR.glowMid);
  gradient.addColorStop(1, COLOR.glowBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Mowing stripes across the pitch.
  ctx.fillStyle = COLOR.stripe;
  for (let x = 0; x < CARD_WIDTH; x += 140) {
    ctx.fillRect(x, 0, 70, CARD_HEIGHT);
  }
}

function shieldOutline(ctx: CanvasRenderingContext2D): void {
  const { top, left, right, sideBottom, tip } = SHIELD;
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(right, top);
  ctx.lineTo(right, sideBottom);
  ctx.quadraticCurveTo(right, 820, tip.x, tip.y);
  ctx.quadraticCurveTo(left, 820, left, sideBottom);
  ctx.closePath();
}

function innerOutline(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(70, 160);
  ctx.lineTo(650, 160);
  ctx.lineTo(650, 596);
  ctx.quadraticCurveTo(650, 800, 360, 930);
  ctx.quadraticCurveTo(70, 800, 70, 596);
  ctx.closePath();
}

function drawShield(ctx: CanvasRenderingContext2D): void {
  shieldOutline(ctx);
  const fill = ctx.createLinearGradient(0, SHIELD.top, 0, SHIELD.tip.y);
  fill.addColorStop(0, COLOR.shieldTop);
  fill.addColorStop(1, COLOR.shieldBottom);
  ctx.fillStyle = fill;
  ctx.fill();

  const rim = ctx.createLinearGradient(SHIELD.left, SHIELD.top, SHIELD.right, SHIELD.tip.y);
  rim.addColorStop(0, COLOR.rimLight);
  rim.addColorStop(0.5, COLOR.rimMid);
  rim.addColorStop(1, COLOR.rimPale);
  ctx.strokeStyle = rim;
  ctx.lineWidth = 5;
  ctx.stroke();

  innerOutline(ctx);
  ctx.setLineDash([6, 8]);
  ctx.strokeStyle = COLOR.innerDash;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = COLOR.crease;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(120, 640);
  ctx.lineTo(600, 640);
  ctx.stroke();
}

/** Draws an image inside a box, cropping to fill it (cover). */
function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, w: number, h: number): void {
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
  const dw = image.naturalWidth * scale;
  const dh = image.naturalHeight * scale;
  ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

/** Draws an image inside a box, keeping its proportions (contain). */
function drawContain(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, size: number): void {
  const scale = Math.min(size / image.naturalWidth, size / image.naturalHeight);
  const dw = image.naturalWidth * scale;
  const dh = image.naturalHeight * scale;
  ctx.drawImage(image, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
}

function portraitPath(ctx: CanvasRenderingContext2D): void {
  const { x, y, width, height, notchAt } = PORTRAIT;
  const notchY = y + height * notchAt;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + width, y);
  ctx.lineTo(x + width, notchY);
  ctx.lineTo(x + width / 2, y + height);
  ctx.lineTo(x, notchY);
  ctx.closePath();
}

function drawPortrait(ctx: CanvasRenderingContext2D, name: string, photo: HTMLImageElement | null): void {
  const { x, y, width, height } = PORTRAIT;
  ctx.save();
  portraitPath(ctx);
  const background = ctx.createLinearGradient(x, y, x + width * 0.5, y + height);
  background.addColorStop(0, COLOR.portraitTop);
  background.addColorStop(1, COLOR.portraitBottom);
  ctx.fillStyle = background;
  ctx.fill();
  ctx.clip();
  if (photo) {
    drawCover(ctx, photo, x, y, width, height);
  } else {
    font(ctx, 900, 100);
    ctx.fillStyle = COLOR.initials;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initialsFor(name) || '?', x + width / 2, y + height / 2);
    ctx.textBaseline = 'alphabetic';
  }
  ctx.restore();

  portraitPath(ctx);
  ctx.strokeStyle = COLOR.portraitEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawHeader(ctx: CanvasRenderingContext2D, logo: HTMLImageElement | null, cardType: string): void {
  const { logo: logoBox, teamX, teamBaseline, chip } = HEADER;
  if (logo) drawContain(ctx, logo, logoBox.x, logoBox.y, logoBox.size);

  // Card-type chip, right-aligned. It is sized to its text.
  font(ctx, 700, 15);
  const chipText = cardType.toUpperCase();
  const chipTextWidth = spacedWidth(ctx, chipText, 3);
  const chipWidth = chipTextWidth + 32;
  const chipLeft = chip.right - chipWidth;
  ctx.strokeStyle = COLOR.chipBorder;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(chipLeft, chip.top, chipWidth, chip.height);
  ctx.fillStyle = COLOR.accent;
  ctx.textBaseline = 'middle';
  drawSpaced(ctx, chipText, chipLeft + chipWidth / 2, chip.top + chip.height / 2, 3, 'center');
  ctx.textBaseline = 'alphabetic';

  // Team name fills the space between the logo and the chip, shrinking if needed.
  const available = chipLeft - 16 - teamX;
  const team = TEAM.name.toUpperCase();
  const size = fitFontSize((s) => {
    font(ctx, 700, s);
    return spacedWidth(ctx, team, 4);
  }, available, 20, 12);
  font(ctx, 700, size);
  ctx.fillStyle = COLOR.teamText;
  drawSpaced(ctx, team, teamX, teamBaseline, 4, 'left');
}

function drawOverall(ctx: CanvasRenderingContext2D, ovr: number): void {
  ctx.save();
  font(ctx, 900, OVR.fontSize);
  ctx.fillStyle = COLOR.text;
  ctx.shadowColor = COLOR.glow;
  ctx.shadowBlur = 30;
  ctx.textAlign = 'center';
  ctx.fillText(String(ovr), OVR.centerX, OVR.baseline);
  ctx.restore();

  ctx.fillStyle = COLOR.accent;
  font(ctx, 600, 18);
  drawSpaced(ctx, 'OVR', OVR.centerX, OVR.labelBaseline, 4, 'center');
}

/**
 * Name fitting. Normal names stay on one line at the largest size that fits, with the usual
 * spacing. A name that does not fit on one line at any size wraps onto two lines, split at a space
 * or hyphen so no word is cut. Only a name too long even for two lines is truncated.
 */
const NAME_STEPS: readonly { spacing: number; min: number; max: number }[] = [
  { spacing: 10, min: NAME.minSize, max: NAME.maxSize },
  { spacing: 4, min: 34, max: NAME.minSize },
  { spacing: 0, min: 28, max: 34 },
];

/** Splits a name at its most balanced space or hyphen, so each line stays readable. */
function balancedSplit(ctx: CanvasRenderingContext2D, text: string, size: number, spacing: number): [string, string] | null {
  const breaks = [...text.matchAll(/[ -]/g)].map((m) => (m.index ?? 0) + (m[0] === '-' ? 1 : 0));
  let best: { lines: [string, string]; widest: number } | null = null;
  for (const at of breaks) {
    if (at <= 0 || at >= text.length) continue;
    const first = text.slice(0, at).trimEnd();
    const second = text.slice(at).trimStart();
    font(ctx, 900, size);
    const widest = Math.max(spacedWidth(ctx, first, spacing), spacedWidth(ctx, second, spacing));
    if (!best || widest < best.widest) best = { lines: [first, second], widest };
  }
  return best ? best.lines : null;
}

function drawName(ctx: CanvasRenderingContext2D, name: string): void {
  const text = name.trim().toUpperCase() || ' ';

  for (const step of NAME_STEPS) {
    const size = fitFontSize(
      (s) => {
        font(ctx, 900, s);
        return spacedWidth(ctx, text, step.spacing);
      },
      NAME.maxWidth,
      step.max,
      step.min,
    );
    font(ctx, 900, size);
    if (spacedWidth(ctx, text, step.spacing) <= NAME.maxWidth) {
      ctx.fillStyle = COLOR.text;
      drawSpaced(ctx, text, NAME.centerX, NAME.baseline, step.spacing, 'center');
      return;
    }
  }

  // Too long for one line: wrap onto two lines at the largest size where both fit.
  const { baselines, maxSize, minSize, spacing } = NAME.twoLine;
  for (let size = maxSize; size >= minSize; size -= 1) {
    const lines = balancedSplit(ctx, text, size, spacing);
    if (!lines) break;
    font(ctx, 900, size);
    if (lines.every((line) => spacedWidth(ctx, line, spacing) <= NAME.maxWidth)) {
      ctx.fillStyle = COLOR.text;
      lines.forEach((line, index) => drawSpaced(ctx, line, NAME.centerX, baselines[index], spacing, 'center'));
      return;
    }
  }

  // Still too long even at the smallest two-line size: shorten the second line with an ellipsis.
  const lines = balancedSplit(ctx, text, minSize, spacing) ?? [text, ''];
  font(ctx, 900, minSize);
  const [first, second] = lines;
  ctx.fillStyle = COLOR.text;
  drawSpaced(ctx, first, NAME.centerX, baselines[0], spacing, 'center');
  const fittedSecond = truncateToWidth((t) => spacedWidth(ctx, t, spacing), second, NAME.maxWidth);
  drawSpaced(ctx, fittedSecond, NAME.centerX, baselines[1], spacing, 'center');
}

function drawSubline(ctx: CanvasRenderingContext2D, seasonLabel: string, roleLabel: string | null): void {
  const text = [seasonLabel, roleLabel?.toUpperCase()].filter(Boolean).join(' · ');
  const size = fitFontSize(
    (s) => {
      font(ctx, 600, s);
      return spacedWidth(ctx, text, 4);
    },
    SUBLINE.maxWidth,
    SUBLINE.size,
    12,
  );
  font(ctx, 600, size);
  ctx.fillStyle = COLOR.muted;
  const fitted = truncateToWidth((t) => spacedWidth(ctx, t, 4), text, SUBLINE.maxWidth);
  drawSpaced(ctx, fitted, NAME.centerX, SUBLINE.baseline, 4, 'center');
}

function drawStats(ctx: CanvasRenderingContext2D, attributes: PlayerCardModel['attributes']): void {
  for (const cell of statCells()) {
    ctx.fillStyle = COLOR.statCell;
    ctx.fillRect(cell.x, STATS.top, cell.width, STATS.height);
    ctx.fillStyle = COLOR.statTop;
    ctx.fillRect(cell.x, STATS.top, cell.width, 3);

    const centerX = cell.x + cell.width / 2;
    ctx.fillStyle = COLOR.muted;
    font(ctx, 600, STATS.labelSize);
    drawSpaced(ctx, cell.key, centerX, STATS.labelBaseline, 3, 'center');

    ctx.fillStyle = COLOR.statValue;
    font(ctx, 900, STATS.valueSize);
    ctx.textAlign = 'center';
    ctx.fillText(String(attributes[cell.key]), centerX, STATS.valueBaseline);

    const barX = cell.x + 12;
    const barWidth = cell.width - 24;
    ctx.fillStyle = COLOR.barTrack;
    ctx.fillRect(barX, STATS.barY, barWidth, STATS.barHeight);
    const fill = ctx.createLinearGradient(barX, 0, barX + barWidth, 0);
    fill.addColorStop(0, COLOR.barFillStart);
    fill.addColorStop(1, COLOR.barFillEnd);
    ctx.fillStyle = fill;
    ctx.fillRect(barX, STATS.barY, barWidth * barFraction(attributes[cell.key]), STATS.barHeight);
  }
}

/**
 * Draws the card on a 720 × 1000 canvas. Only text from the model appears; no helper or
 * explanatory text is drawn. Card type changes the OVR value only, never the attributes.
 */
export function drawPlayerCard(ctx: CanvasRenderingContext2D, model: PlayerCardModel, images: CardImages): void {
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  paintBackground(ctx);
  drawShield(ctx);
  drawHeader(ctx, images.logo, model.cardType);
  drawOverall(ctx, model.ovr);

  drawPortrait(ctx, model.name, images.photo);
  drawName(ctx, model.name);
  drawSubline(ctx, model.seasonLabel, model.roleLabel);
  drawStats(ctx, model.attributes);

  ctx.restore();
}
