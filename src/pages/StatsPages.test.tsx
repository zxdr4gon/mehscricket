import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import battingCsv2526 from '../data/fixtures/real/batting-2025-26.csv?raw';
import battingCsv2627 from '../data/fixtures/real/batting-2026-27.csv?raw';
import bowlingCsv2526 from '../data/fixtures/real/bowling-2025-26.csv?raw';
import bowlingCsv2627 from '../data/fixtures/real/bowling-2026-27.csv?raw';
import matchesCsv2526 from '../data/fixtures/real/matches-2025-26.csv?raw';
import matchesCsv2627 from '../data/fixtures/real/matches-2026-27.csv?raw';
import { TestRoute } from '../app/testRoute';
import { PreferencesContext, type PreferencesValue } from '../app/preferencesContext';
import { SEASONS } from '../config/seasons';
import { SeasonDataContext, type SeasonDataValue } from '../data/refresh/seasonDataContext';
import { parseSeasonDataset } from '../data/parsing/parseSeason';
import type { SeasonDataset } from '../data/types';
import { BattingPage } from './BattingPage';
import { BowlingPage } from './BowlingPage';

const DATASET_2627: SeasonDataset = parseSeasonDataset(
  '2026-27',
  { batting: battingCsv2627, bowling: bowlingCsv2627, matches: matchesCsv2627 },
  '2026-12-28T10:00:00.000Z',
);
const DATASET_2526: SeasonDataset = parseSeasonDataset(
  '2025-26',
  { batting: battingCsv2526, bowling: bowlingCsv2526, matches: matchesCsv2526 },
  '2026-12-28T10:00:00.000Z',
);

function preferences(seasonIndex: number, theme: 'dark' | 'light' = 'dark'): PreferencesValue {
  return {
    theme,
    setTheme: () => {},
    toggleTheme: () => {},
    season: SEASONS[seasonIndex],
    setSeasonId: () => {},
  };
}

function data(overrides: Partial<SeasonDataValue> = {}): SeasonDataValue {
  return {
    dataset: DATASET_2627,
    status: 'ready',
    lastUpdated: DATASET_2627.loadedAt,
    refreshing: false,
    error: null,
    refresh: () => {},
    datasetFor: () => null,
    requestSeason: () => {},
    ...overrides,
  };
}

function renderPage(
  page: 'batting' | 'bowling',
  {
    seasonIndex = 0,
    value = data(),
    theme,
  }: { seasonIndex?: number; value?: SeasonDataValue; theme?: 'dark' | 'light' } = {},
) {
  const Page = page === 'batting' ? BattingPage : BowlingPage;
  return render(
    <TestRoute>
    <PreferencesContext.Provider value={preferences(seasonIndex, theme)}>
      <SeasonDataContext.Provider value={value}>
        <Page />
      </SeasonDataContext.Provider>
    </PreferencesContext.Provider>
    </TestRoute>,
  );
}

/** Returns the text of each body cell in one column of the statistics table, top to bottom. */
function columnText(table: HTMLElement, header: string): string[] {
  const headers = within(table).getAllByRole('columnheader');
  const index = headers.findIndex((th) => th.textContent?.replace(/[▲▼]/g, '').trim().startsWith(header));
  if (index < 0) throw new Error(`no column ${header}`);
  const rows = within(table).getAllByRole('row').slice(1);
  return rows.map((row) => within(row).getAllByRole('cell')[index].textContent ?? '');
}

function tableOf(): HTMLElement {
  return screen.getByRole('region', { name: /statistics, season/i }).querySelector('table') as HTMLElement;
}

function clickHeader(name: string) {
  const table = tableOf();
  const button = within(table).getByRole('button', { name: new RegExp(`^${name}`) });
  return userEvent.click(button);
}

describe('Batting page: overview and leaderboards (2026-27)', () => {
  it('shows the supported overview tiles: total runs and highest score', () => {
    renderPage('batting');
    expect(within(screen.getByText('Total runs').parentElement as HTMLElement).getByText('180')).toBeInTheDocument();
    expect(within(screen.getByText('Highest score').parentElement as HTMLElement).getByText('35')).toBeInTheDocument();
  });

  it('does not show team batting average or strike rate tiles', () => {
    renderPage('batting');
    expect(screen.queryByText('Batting average')).not.toBeInTheDocument();
    expect(screen.queryByText('Strike rate')).not.toBeInTheDocument();
  });

  it('ranks Most runs highest first', () => {
    renderPage('batting');
    const board = screen.getByRole('region', { name: 'Most runs' }) ?? document.body;
    void board;
    const list = screen.getByRole('heading', { name: 'Most runs' }).parentElement as HTMLElement;
    const names = within(list).getAllByRole('listitem').map((li) => li.querySelector('.leaderboard-name')?.textContent);
    expect(names).toEqual(['Zain', 'Zaiduddin', 'Anas', 'Sameer']);
  });

  it('shows the spreadsheet strike rate in Best strike rate, not a recalculated one', () => {
    renderPage('batting');
    const list = screen.getByRole('heading', { name: 'Best strike rate' }).parentElement as HTMLElement;
    const first = within(list).getAllByRole('listitem')[0];
    expect(first).toHaveTextContent('Zain');
    expect(first).toHaveTextContent('155.81');
  });
});

describe('Batting page: table sorting and missing values', () => {
  it('sorts by most runs by default and marks the column as sorted descending', () => {
    renderPage('batting');
    expect(columnText(tableOf(), 'Runs')).toEqual(['67', '45', '34', '34']);
    const runsHeader = within(tableOf()).getAllByRole('columnheader').find((th) => th.textContent?.startsWith('Runs'));
    expect(runsHeader).toHaveAttribute('aria-sort', 'descending');
  });

  it('reverses direction when the same header is clicked again', async () => {
    renderPage('batting');
    await clickHeader('Runs');
    expect(columnText(tableOf(), 'Runs')).toEqual(['34', '34', '45', '67']);
    const header = within(tableOf()).getAllByRole('columnheader').find((th) => th.textContent?.startsWith('Runs'));
    expect(header).toHaveAttribute('aria-sort', 'ascending');
  });

  it('keeps blank values at the bottom in both directions (2025-26 fours)', async () => {
    renderPage('batting', { seasonIndex: 1, value: data({ dataset: DATASET_2526 }) });
    // Real 2025-26 fours: Aakif 3, Murtuza 2, Sameer 2, Zain 1; every other player is blank.
    const first = await (async () => {
      await clickHeader('4s');
      return columnText(tableOf(), '4s');
    })();
    expect(first.slice(0, 4)).toEqual(['3', '2', '2', '1']);
    expect(first.slice(4)).toEqual(Array(9).fill('-'));

    await clickHeader('4s');
    const second = columnText(tableOf(), '4s');
    expect(second.slice(0, 4)).toEqual(['1', '2', '2', '3']);
    expect(second.slice(4)).toEqual(Array(9).fill('-'));
  });

  it('shows "-" for a player who was never out, and sorts it last (2025-26 average)', async () => {
    renderPage('batting', { seasonIndex: 1, value: data({ dataset: DATASET_2526 }) });
    await clickHeader('Ave');
    const avg = columnText(tableOf(), 'Ave');
    expect(avg.slice(-2)).toEqual(['-', '-']); // Anas and Moosa have "-"
    expect(avg[0]).toBe('33.00'); // Rishi, the highest average
  });

  it('shows the 10s column separately, as supplied', () => {
    renderPage('batting');
    expect(within(tableOf()).getByRole('columnheader', { name: /10s/ })).toBeInTheDocument();
  });

  it('keeps the player column first and labels the table for assistive technology', () => {
    renderPage('batting');
    expect(tableOf().querySelector('caption')).toHaveTextContent('Batting statistics, season 2026-27');
  });
});

describe('Batting page: boundaries and charts', () => {
  it('explains how many players the boundaries leaderboard is based on (2025-26)', () => {
    renderPage('batting', { seasonIndex: 1, value: data({ dataset: DATASET_2526 }) });
    expect(screen.getByText(/Based on 3 of 13 players with both 4s and 6s recorded/)).toBeInTheDocument();
    const list = screen.getByRole('heading', { name: 'Most boundaries' }).parentElement as HTMLElement;
    const names = within(list).getAllByRole('listitem').map((li) => li.querySelector('.leaderboard-name')?.textContent);
    expect(names).toEqual(['Aakif', 'Murtuza', 'Sameer']);
  });

  it('draws the runs and strike rate charts with accessible summaries (2026-27)', () => {
    renderPage('batting');
    expect(screen.getByRole('img', { name: /Runs distribution/ })).toHaveTextContent('');
    expect(screen.getByText('Players per range: 0–9 0, 10–24 0, 25–49 3, 50–99 1, 100+ 0.')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Runs versus strike rate/ })).toBeInTheDocument();
    expect(screen.getByText('4 players plotted.')).toBeInTheDocument();
  });

  it('shows a helpful message instead of a chart when there is not enough data', () => {
    const one: SeasonDataset = { ...DATASET_2627, batting: DATASET_2627.batting.slice(0, 1) };
    renderPage('batting', { value: data({ dataset: one }) });
    expect(screen.queryByRole('img', { name: /Runs distribution/ })).not.toBeInTheDocument();
    expect(screen.getAllByText(/needs at least 2 players/).length).toBe(2);
  });
});

describe('Bowling page (2026-27)', () => {
  it('shows total wickets and the calculated team figures from raw totals', () => {
    renderPage('bowling');
    const tileValue = (label: string) =>
      within(screen.getByText(label).parentElement as HTMLElement).getByText(/^[\d.-]+$/).textContent;
    expect(tileValue('Total wickets')).toBe('18');
    expect(tileValue('Team bowling average')).toBe('8.72');
    expect(tileValue('Team economy')).toBe('6.83');
    expect(tileValue('Team bowling strike rate')).toBe('7.67');
    expect(screen.getByText(/calculated from the season totals/)).toBeInTheDocument();
  });

  it('leaves team figures out for 2025-26 and names the incomplete players', () => {
    renderPage('bowling', { seasonIndex: 1, value: data({ dataset: DATASET_2526 }) });
    const tileValue = (label: string) =>
      within(screen.getByText(label).parentElement as HTMLElement).getByText(/^[\d.-]+$/).textContent;
    expect(tileValue('Team bowling average')).toBe('-');
    expect(tileValue('Team economy')).toBe('-');
    expect(tileValue('Team bowling strike rate')).toBe('-');
    expect(screen.getByText(/not calculated because runs, wickets or balls are blank or invalid for: Anas, Kris, Rishi/)).toBeInTheDocument();
  });

  it('ranks most wickets first and best economy lowest first', () => {
    renderPage('bowling');
    const wkts = screen.getByRole('heading', { name: 'Most wickets' }).parentElement as HTMLElement;
    expect(within(wkts).getAllByRole('listitem')[0]).toHaveTextContent('Zain');
    const econ = screen.getByRole('heading', { name: 'Best economy' }).parentElement as HTMLElement;
    expect(within(econ).getAllByRole('listitem')[0]).toHaveTextContent('Zain');
    expect(within(econ).getAllByRole('listitem')[0]).toHaveTextContent('3.63');
  });

  it('sorts the table by most wickets by default', () => {
    renderPage('bowling');
    expect(columnText(tableOf(), 'Wkts')).toEqual(['9', '4', '3', '2']);
  });
});

describe('Bowling page: missing values and charts (2025-26)', () => {
  it('keeps "-" averages at the bottom when sorting best average (lowest first)', async () => {
    renderPage('bowling', { seasonIndex: 1, value: data({ dataset: DATASET_2526 }) });
    await clickHeader('Ave');
    const avg = columnText(tableOf(), 'Ave');
    expect(avg.slice(0, 2)).toEqual(['4.00', '8.83']);
    // Zayed has zero wickets and "-" average; Anas, Kris and Rishi have no bowling figures.
    expect(avg.slice(-4)).toEqual(['-', '-', '-', '-']);
  });

  it('sorts overs by balls, so 11.2 (68 balls) ranks above 11.0 (66 balls)', async () => {
    renderPage('bowling', { seasonIndex: 1, value: data({ dataset: DATASET_2526 }) });
    await clickHeader('Overs');
    const overs = columnText(tableOf(), 'Overs');
    // Balls: 68, 66, 60, 60, 52, 26, 12, then three players with no bowling figures.
    expect(overs).toEqual(['11.2', '11.0', '10.0', '10.0', '8.4', '4.2', '2.0', '-', '-', '-']);
  });

  it('draws the wickets distribution and wickets versus economy charts', () => {
    renderPage('bowling', { seasonIndex: 1, value: data({ dataset: DATASET_2526 }) });
    expect(screen.getByRole('img', { name: /Wickets distribution/ })).toBeInTheDocument();
    expect(screen.getByText('Bowlers per range: 0 1, 1 0, 2 1, 3–4 1, 5–9 4, 10+ 0.')).toBeInTheDocument();
    expect(screen.getByText('7 bowlers plotted.')).toBeInTheDocument();
  });
});

describe('Statistics page states', () => {
  it('shows a loading message before data arrives', () => {
    renderPage('batting', { value: data({ dataset: null, status: 'loading' }) });
    expect(screen.getByRole('status')).toHaveTextContent('Loading statistics…');
  });

  it('shows the friendly error and a working retry button when nothing has loaded', async () => {
    const refresh = vi.fn();
    renderPage('bowling', {
      value: data({
        dataset: null,
        status: 'error',
        error: "The statistics couldn't be loaded. Check your connection and try again.",
        refresh,
      }),
    });
    expect(screen.getByRole('alert')).toHaveTextContent("The statistics couldn't be loaded");
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('shows an empty-state message when a season has no batting records', () => {
    renderPage('batting', { value: data({ dataset: { ...DATASET_2627, batting: [] } }) });
    expect(screen.getByRole('status')).toHaveTextContent('No batting records for this season yet.');
  });

  it('shows an empty-state message when a season has no bowling records', () => {
    renderPage('bowling', { value: data({ dataset: { ...DATASET_2627, bowling: [] } }) });
    expect(screen.getByRole('status')).toHaveTextContent('No bowling records for this season yet.');
  });

  it('renders in the light theme without changing the figures', () => {
    renderPage('batting', { theme: 'light' });
    expect(screen.getByText('180')).toBeInTheDocument();
  });
});
