import { TEAM } from '../../config/team';
import { initialsFor } from '../../domain/cricket/photos';
import type { PlayerCardModel } from '../../domain/cricket/playerCard';
import { CARD_HEIGHT, CARD_WIDTH, layoutCard, type Box } from '../../domain/cricket/playerCardLayout';

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const COLOR = {
  top: '#071321',
  bottom: '#0c2b57',
  text: '#eef4ff',
  muted: '#93a9c8',
  accent: '#6ea8ff',
  tile: 'rgba(110, 168, 255, 0.10)',
  tileEdge: 'rgba(110, 168, 255, 0.30)',
  photoFallback: '#16325e',
} as const;

export interface CardImages {
  /** The player's photo, or null to draw the initials instead. */
  photo: HTMLImageElement | null;
  /** The team logo, or null to leave it out. */
  logo: HTMLImageElement | null;
}

/** Draws the card on a 720 × 1000 canvas. Text is drawn only from the model; nothing else appears. */
export function drawPlayerCard(ctx: CanvasRenderingContext2D, model: PlayerCardModel, images: CardImages): void {
  const layout = layoutCard(model);

  paintBackground(ctx);

  if (images.logo) {
    drawContained(ctx, images.logo, layout.logo);
  }
  ctx.fillStyle = COLOR.text;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  setFont(ctx, 700, 26);
  ctx.fillText(TEAM.name, layout.logo.x + layout.logo.w + 16, layout.teamY);

  drawPhoto(ctx, layout.photo, model.name, images.photo);

  ctx.fillStyle = COLOR.text;
  fitText(ctx, model.name || ' ', layout.photo.w, 800, 44, 28);
  ctx.fillText(model.name, layout.photo.x, layout.nameY);

  if (model.roleLabel) {
    ctx.fillStyle = COLOR.accent;
    setFont(ctx, 700, 22);
    ctx.fillText(model.roleLabel.toUpperCase(), layout.photo.x, layout.roleY);
  }

  ctx.fillStyle = COLOR.muted;
  setFont(ctx, 500, 20);
  ctx.fillText(`Season ${model.seasonLabel}`, layout.photo.x, layout.seasonY);

  for (const section of layout.sections) {
    ctx.fillStyle = COLOR.accent;
    setFont(ctx, 700, 18);
    ctx.fillText(section.title.toUpperCase(), layout.photo.x, section.titleY);

    for (const tile of section.tiles) {
      drawTile(ctx, tile.box, tile.label, tile.value);
    }
  }
}

function paintBackground(ctx: CanvasRenderingContext2D): void {
  const gradient = ctx.createLinearGradient(0, 0, 0, CARD_HEIGHT);
  gradient.addColorStop(0, COLOR.top);
  gradient.addColorStop(1, COLOR.bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
}

function setFont(ctx: CanvasRenderingContext2D, weight: number, size: number): void {
  ctx.font = `${weight} ${size}px ${FONT}`;
}

/** Shrinks the font size until the text fits the width, never below the minimum. */
function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, weight: number, start: number, min: number): number {
  let size = start;
  setFont(ctx, weight, size);
  while (size > min && ctx.measureText(text).width > maxWidth) {
    size -= 1;
    setFont(ctx, weight, size);
  }
  return size;
}

function rounded(ctx: CanvasRenderingContext2D, box: Box, radius: number): void {
  const r = Math.min(radius, box.w / 2, box.h / 2);
  ctx.beginPath();
  ctx.moveTo(box.x + r, box.y);
  ctx.arcTo(box.x + box.w, box.y, box.x + box.w, box.y + box.h, r);
  ctx.arcTo(box.x + box.w, box.y + box.h, box.x, box.y + box.h, r);
  ctx.arcTo(box.x, box.y + box.h, box.x, box.y, r);
  ctx.arcTo(box.x, box.y, box.x + box.w, box.y, r);
  ctx.closePath();
}

function drawPhoto(ctx: CanvasRenderingContext2D, box: Box, name: string, photo: HTMLImageElement | null): void {
  ctx.save();
  rounded(ctx, box, 18);
  ctx.clip();
  if (photo) {
    const scale = Math.max(box.w / photo.width, box.h / photo.height);
    const w = photo.width * scale;
    const h = photo.height * scale;
    ctx.drawImage(photo, box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h);
  } else {
    ctx.fillStyle = COLOR.photoFallback;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.fillStyle = COLOR.accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    setFont(ctx, 800, Math.round(box.h * 0.36));
    ctx.fillText(initialsFor(name), box.x + box.w / 2, box.y + box.h / 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
  ctx.restore();
}

/** Tiles shorter than this put the label and value on one line, so they never overlap. */
const STACKED_TILE_MIN_HEIGHT = 66;

function drawTile(ctx: CanvasRenderingContext2D, box: Box, label: string, value: string): void {
  ctx.save();
  rounded(ctx, box, 12);
  ctx.fillStyle = COLOR.tile;
  ctx.fill();
  ctx.strokeStyle = COLOR.tileEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  const padding = 14;
  const inner = box.w - padding * 2;

  if (box.h >= STACKED_TILE_MIN_HEIGHT) {
    const labelSize = 16;
    const valueSize = fitText(ctx, value, inner, 700, Math.min(34, Math.round(box.h * 0.42)), 16);

    ctx.fillStyle = COLOR.muted;
    setFont(ctx, 500, labelSize);
    ctx.fillText(label, box.x + padding, box.y + padding + labelSize);

    ctx.fillStyle = COLOR.text;
    setFont(ctx, 700, valueSize);
    ctx.fillText(value, box.x + padding, box.y + box.h - padding);
    return;
  }

  // One line: label on the left, value on the right, both vertically centred.
  const middle = box.y + box.h / 2;
  ctx.fillStyle = COLOR.muted;
  setFont(ctx, 500, 16);
  ctx.textBaseline = 'middle';
  ctx.fillText(label, box.x + padding, middle);
  const labelWidth = ctx.measureText(label).width;

  ctx.fillStyle = COLOR.text;
  fitText(ctx, value, Math.max(40, inner - labelWidth - 10), 700, 24, 14);
  ctx.textAlign = 'right';
  ctx.fillText(value, box.x + box.w - padding, middle);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

/** Draws an image inside a box, keeping its proportions. */
function drawContained(ctx: CanvasRenderingContext2D, image: HTMLImageElement, box: Box): void {
  const scale = Math.min(box.w / image.width, box.h / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  ctx.drawImage(image, box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h);
}
