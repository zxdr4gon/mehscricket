import type { CardSection, CardStat, PlayerCardModel } from './playerCard';

export const CARD_WIDTH = 720;
export const CARD_HEIGHT = 1000;

const MARGIN = 48;
const CONTENT_WIDTH = CARD_WIDTH - MARGIN * 2;
const TOP_BAND_HEIGHT = 120;
const NAME_BLOCK_HEIGHT = 116;
const SPACE_AFTER_PHOTO = 28;
const SPACE_AFTER_NAME = 28;
const BOTTOM_MARGIN = 40;
const TILE_GAP = 12;
const SECTION_TITLE_HEIGHT = 34;
const SECTION_GAP = 22;
const MIN_ROW_HEIGHT = 44;
const MAX_ROW_HEIGHT = 160;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TileLayout {
  box: Box;
  label: string;
  value: string;
}

export interface SectionLayout {
  title: CardSection['title'];
  titleY: number;
  tiles: TileLayout[];
}

export interface CardLayout {
  logo: Box;
  teamY: number;
  photo: Box;
  nameY: number;
  roleY: number;
  seasonY: number;
  sections: SectionLayout[];
}

/** Three columns for lists of three or more statistics; otherwise one column per statistic. */
function columnsFor(count: number): number {
  return count >= 3 ? 3 : Math.max(1, count);
}

/**
 * Positions every element on the fixed 720 × 1000 card. The photo grows when only one main
 * discipline is present, and the statistics area is shared between the sections that exist. Rows
 * grow to fill the area so a batting-only or bowling-only card has no empty band.
 */
export function layoutCard(model: PlayerCardModel): CardLayout {
  const mainSections = model.sections.filter((section) => section.title !== 'Fielding').length;
  const photoHeight = mainSections >= 2 ? 200 : 300;
  const photo: Box = { x: MARGIN, y: TOP_BAND_HEIGHT, w: CONTENT_WIDTH, h: photoHeight };

  const nameTop = photo.y + photo.h + SPACE_AFTER_PHOTO;
  const statsTop = nameTop + NAME_BLOCK_HEIGHT + SPACE_AFTER_NAME;
  const statsBottom = CARD_HEIGHT - BOTTOM_MARGIN;
  const area = statsBottom - statsTop;

  const plans = model.sections.map((section) => {
    const columns = columnsFor(section.stats.length);
    return { section, columns, rows: Math.ceil(section.stats.length / columns) };
  });
  const totalRows = plans.reduce((sum, plan) => sum + plan.rows, 0);
  const fixed = plans.length * SECTION_TITLE_HEIGHT + Math.max(0, plans.length - 1) * SECTION_GAP;
  const rowHeight =
    totalRows > 0 ? Math.min(MAX_ROW_HEIGHT, Math.max(MIN_ROW_HEIGHT, (area - fixed) / totalRows)) : 0;
  const used = fixed + totalRows * rowHeight;

  let cursor = statsTop + Math.max(0, (area - used) / 2);
  const sections: SectionLayout[] = plans.map((plan) => {
    const titleY = cursor + SECTION_TITLE_HEIGHT - 10;
    const tilesTop = cursor + SECTION_TITLE_HEIGHT;
    const tileWidth = (CONTENT_WIDTH - (plan.columns - 1) * TILE_GAP) / plan.columns;
    const tiles: TileLayout[] = plan.section.stats.map((stat: CardStat, index) => {
      const row = Math.floor(index / plan.columns);
      const column = index % plan.columns;
      return {
        box: {
          x: MARGIN + column * (tileWidth + TILE_GAP),
          y: tilesTop + row * rowHeight,
          w: tileWidth,
          h: rowHeight - TILE_GAP,
        },
        label: stat.label,
        value: stat.value,
      };
    });
    cursor = tilesTop + plan.rows * rowHeight + SECTION_GAP;
    return { title: plan.section.title, titleY, tiles };
  });

  return {
    logo: { x: MARGIN, y: 34, w: 56, h: 56 },
    teamY: 68,
    photo,
    nameY: nameTop + 46,
    roleY: nameTop + 82,
    seasonY: nameTop + 110,
    sections,
  };
}
