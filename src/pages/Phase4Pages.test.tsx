import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import battingCsv2526 from '../data/fixtures/real/batting-2025-26.csv?raw';
import battingCsv2627 from '../data/fixtures/real/batting-2026-27.csv?raw';
import bowlingCsv2526 from '../data/fixtures/real/bowling-2025-26.csv?raw';
import bowlingCsv2627 from '../data/fixtures/real/bowling-2026-27.csv?raw';
import matchesCsv2526 from '../data/fixtures/real/matches-2025-26.csv?raw';
import matchesCsv2627 from '../data/fixtures/real/matches-2026-27.csv?raw';
import { PreferencesContext, type PreferencesValue } from '../app/preferencesContext';
import { TestRoute } from '../app/testRoute';
import { SEASONS } from '../config/seasons';
import { SeasonDataContext, type SeasonDataValue } from '../data/refresh/seasonDataContext';
import { parseSeasonDataset } from '../data/parsing/parseSeason';
import type { SeasonDataset } from '../data/types';
import { MatchesPage } from './MatchesPage';
import { MatchDetailPage } from './MatchDetailPage';
import { PlayersPage } from './PlayersPage';

const LOADED = '2026-12-28T10:00:00.000Z';
const DATASET_2627: SeasonDataset = parseSeasonDataset(
  '2026-27',
  { batting: battingCsv2627, bowling: bowlingCsv2627, matches: matchesCsv2627 },
  LOADED,
);
const DATASET_2526: SeasonDataset = parseSeasonDataset(
  '2025-26',
  { batting: battingCsv2526, bowling: bowlingCsv2526, matches: matchesCsv2526 },
  LOADED,
);

function preferences(seasonIndex: number): PreferencesValue {
  return {
    theme: 'dark',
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
    lastUpdated: LOADED,
    refreshing: false,
    error: null,
    refresh: () => {},
    datasetFor: (id) => (id === '2025-26' ? DATASET_2526 : id === '2026-27' ? DATASET_2627 : null),
    requestSeason: () => {},
    ...overrides,
  };
}

function wrap(ui: React.ReactElement, options: { seasonIndex?: number; value?: SeasonDataValue; route?: Omit<Parameters<typeof TestRoute>[0], 'children'> } = {}) {
  return render(
    <TestRoute {...options.route}>
      <PreferencesContext.Provider value={preferences(options.seasonIndex ?? 0)}>
        <SeasonDataContext.Provider value={options.value ?? data()}>{ui}</SeasonDataContext.Provider>
      </PreferencesContext.Provider>
    </TestRoute>,
  );
}

describe('MatchesPage', () => {
  it('lists newest first by default and links each match to its detail page', () => {
    wrap(<MatchesPage />);
    const links = screen.getAllByRole('link');
    expect(links[0]).toHaveAttribute('href', '/matches/2026-11-07-niles-west');
    expect(links[1]).toHaveAttribute('href', '/matches/2026-03-23-lake-park');
  });

  it('reverses the order when Oldest first is chosen', async () => {
    const user = userEvent.setup();
    wrap(<MatchesPage />);
    await user.click(screen.getByRole('button', { name: 'Oldest first' }));
    expect(screen.getAllByRole('link')[0]).toHaveAttribute('href', '/matches/2026-03-23-lake-park');
    expect(screen.getByRole('button', { name: 'Oldest first' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('filters by result and says so when nothing matches', async () => {
    const user = userEvent.setup();
    wrap(<MatchesPage />);
    await user.click(screen.getByRole('button', { name: /^Lost/ }));
    expect(screen.getByText('No matches with this result in this season.')).toBeInTheDocument();
    expect(screen.queryAllByRole('link')).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: /^Won/ }));
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });
});

describe('MatchDetailPage', () => {
  it('shows each season its own figures with a data-quality warning for a cross-season conflict', () => {
    wrap(<MatchDetailPage matchId="2026-11-07-niles-west" />);
    expect(screen.getByRole('heading', { level: 1, name: 'v Niles West' })).toBeInTheDocument();
    const warning = screen.getByRole('complementary', { name: /Recorded differently in the 2025-26 season/ });
    expect(within(warning).getByRole('row', { name: /Result/ })).toBeInTheDocument();
    expect(screen.getByText('Player figures for this match are not recorded in the source.')).toBeInTheDocument();
  });

  it('has no warning while the other season is not loaded', () => {
    wrap(<MatchDetailPage matchId="2026-03-23-lake-park" />, {
      value: data({ datasetFor: () => null }),
    });
    expect(screen.queryByRole('complementary')).toBeNull();
  });

  it('shows a not-found message for an ID outside the selected season', () => {
    wrap(<MatchDetailPage matchId="2001-01-01-nobody" />);
    expect(screen.getByRole('heading', { name: 'Match not found' })).toBeInTheDocument();
  });

  it('requests the other season when it is not loaded yet', () => {
    const requestSeason = vi.fn();
    wrap(<MatchDetailPage matchId="2026-11-07-niles-west" />, {
      value: data({ datasetFor: () => null, requestSeason }),
    });
    expect(requestSeason).toHaveBeenCalledWith('2025-26');
  });
});

describe('PlayersPage', () => {
  it('searches and sorts together', async () => {
    const user = userEvent.setup();
    wrap(<PlayersPage />);
    await user.type(screen.getByLabelText('Search players'), 'zai');
    const names = screen.getAllByRole('link').map((el) => el.querySelector('.player-card-name')?.textContent);
    expect(names).toEqual(['Zaiduddin', 'Zain']);
    await user.selectOptions(screen.getByLabelText('Sort by'), 'runs');
    const sorted = screen.getAllByRole('link').map((el) => el.querySelector('.player-card-name')?.textContent);
    expect(sorted[0]).toBe('Zain');
  });

  it('opens a profile from the URL and closes it with Escape', async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    wrap(<PlayersPage />, { route: { search: '?player=zain', navigate } });
    const dialog = screen.getByRole('dialog', { name: 'Zain' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    await user.keyboard('{Escape}');
    expect(navigate).toHaveBeenCalledWith('/players', { replace: true, scroll: false });
  });

  it('explains when a linked player is not in the selected season', () => {
    wrap(<PlayersPage />, { route: { search: '?player=nobody' } });
    expect(screen.getByText(/isn't recorded in the 2026-27 season/)).toBeInTheDocument();
  });

  it('keeps the open profile consistent when the season changes', () => {
    const { rerender } = wrap(<PlayersPage />, { route: { search: '?player=zain' } });
    expect(screen.getByRole('dialog', { name: 'Zain' })).toBeInTheDocument();
    rerender(
      <TestRoute search="?player=zain">
        <PreferencesContext.Provider value={preferences(1)}>
          <SeasonDataContext.Provider value={data({ dataset: DATASET_2526 })}>
            <PlayersPage />
          </SeasonDataContext.Provider>
        </PreferencesContext.Provider>
      </TestRoute>,
    );
    expect(screen.getByRole('dialog').textContent).toMatch(/Zain/);
  });
});
