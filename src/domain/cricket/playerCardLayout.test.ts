import { describe, expect, it } from 'vitest';
import batting2526 from '../../data/fixtures/real/batting-2025-26.csv?raw';
import batting2627 from '../../data/fixtures/real/batting-2026-27.csv?raw';
import bowling2526 from '../../data/fixtures/real/bowling-2025-26.csv?raw';
import bowling2627 from '../../data/fixtures/real/bowling-2026-27.csv?raw';
import matches2526 from '../../data/fixtures/real/matches-2025-26.csv?raw';
import matches2627 from '../../data/fixtures/real/matches-2026-27.csv?raw';
import { parseSeasonDataset } from '../../data/parsing/parseSeason';
import { buildPlayers, type PlayerProfile } from './players';
import { cardFromProfile, type PlayerCardModel } from './playerCard';
import { CARD_HEIGHT, CARD_WIDTH, layoutCard, type Box } from './playerCardLayout';

const LOADED = '2026-12-29T10:00:00.000Z';
const DS2627 = parseSeasonDataset('2026-27', { batting: batting2627, bowling: bowling2627, matches: matches2627 }, LOADED);
const DS2526 = parseSeasonDataset('2025-26', { batting: batting2526, bowling: bowling2526, matches: matches2526 }, LOADED);

const BOTTOM_LIMIT = CARD_HEIGHT - 40;

function tileBoxes(model: PlayerCardModel): Box[] {
  return layoutCard(model).sections.flatMap((s) => s.tiles.map((t) => t.box));
}

function lowest(boxes: Box[]): number {
  return Math.max(...boxes.map((b) => b.y + b.h));
}

describe('player card layout', () => {
  it('keeps every tile inside the card for every player in both seasons', () => {
    const profiles: PlayerProfile[] = [
      ...buildPlayers(DS2627.batting, DS2627.bowling),
      ...buildPlayers(DS2526.batting, DS2526.bowling),
    ];
    for (const profile of profiles) {
      const model = cardFromProfile(profile, '2026-27', null);
      for (const box of tileBoxes(model)) {
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.w).toBeLessThanOrEqual(CARD_WIDTH);
        expect(box.y + box.h).toBeLessThanOrEqual(BOTTOM_LIMIT + 0.5);
      }
    }
  });

  it('fills the statistics area with a batting-only card (no empty band at the bottom)', () => {
    const eshan = buildPlayers(DS2526.batting, DS2526.bowling).find((p) => p.name === 'Eshan')!;
    const model = cardFromProfile(eshan, '2025-26', null);
    const boxes = tileBoxes(model);
    // Only the batting section exists, so its tiles reach the bottom margin (within one tile gap).
    expect(BOTTOM_LIMIT - lowest(boxes)).toBeLessThan(13);
  });

  it('uses a taller photo when only one main discipline is present', () => {
    const zain = buildPlayers(DS2627.batting, DS2627.bowling).find((p) => p.name === 'Zain')!;
    const both = layoutCard(cardFromProfile(zain, '2026-27', null));
    const single = layoutCard(
      cardFromProfile({ ...zain, batting: null, battingPlayed: false, role: 'Bowling' }, '2026-27', null),
    );
    expect(single.photo.h).toBeGreaterThan(both.photo.h);
  });

  it('places the sections in order without overlapping each other', () => {
    const zain = buildPlayers(DS2627.batting, DS2627.bowling).find((p) => p.name === 'Zain')!;
    const layout = layoutCard(cardFromProfile(zain, '2026-27', null));
    const bottoms = layout.sections.map((s) => Math.max(...s.tiles.map((t) => t.box.y + t.box.h)));
    const tops = layout.sections.map((s) => Math.min(...s.tiles.map((t) => t.box.y)));
    for (let i = 1; i < layout.sections.length; i++) {
      expect(tops[i]).toBeGreaterThan(bottoms[i - 1]);
    }
  });

  it('keeps the name and role below the photo and above the statistics', () => {
    const zain = buildPlayers(DS2627.batting, DS2627.bowling).find((p) => p.name === 'Zain')!;
    const layout = layoutCard(cardFromProfile(zain, '2026-27', null));
    const photoBottom = layout.photo.y + layout.photo.h;
    expect(layout.nameY).toBeGreaterThan(photoBottom);
    expect(layout.seasonY).toBeLessThan(layout.sections[0].titleY);
  });
});
