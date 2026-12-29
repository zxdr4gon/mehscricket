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
import { ComparePage } from './ComparePage';

const LOADED = '2026-12-29T10:00:00.000Z';
const DS2627: SeasonDataset = parseSeasonDataset(
  '2026-27',
  { batting: battingCsv2627, bowling: bowlingCsv2627, matches: matchesCsv2627 },
  LOADED,
);
const DS2526: SeasonDataset = parseSeasonDataset(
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

function data(dataset: SeasonDataset): SeasonDataValue {
  return {
    dataset,
    status: 'ready',
    lastUpdated: LOADED,
    refreshing: false,
    error: null,
    refresh: () => {},
    datasetFor: () => dataset,
    requestSeason: () => {},
  };
}

function renderCompare(search: string, dataset: SeasonDataset, navigate = vi.fn()) {
  const seasonIndex = dataset === DS2526 ? 1 : 0;
  render(
    <TestRoute path="/compare" search={search} navigate={navigate}>
      <PreferencesContext.Provider value={preferences(seasonIndex)}>
        <SeasonDataContext.Provider value={data(dataset)}>
          <ComparePage />
        </SeasonDataContext.Provider>
      </PreferencesContext.Provider>
    </TestRoute>,
  );
  return navigate;
}

describe('ComparePage', () => {
  it('shows only the two selectors when nobody is selected', () => {
    renderCompare('', DS2627);
    expect(screen.getByLabelText('Player one')).toHaveValue('');
    expect(screen.getByLabelText('Player two')).toHaveValue('');
    expect(screen.queryByRole('heading', { name: 'Batting' })).toBeNull();
  });

  it('compares two players from the URL with the right sections and values', () => {
    renderCompare('?a=zain&b=zaiduddin', DS2627);
    expect(screen.getByLabelText('Player one')).toHaveValue('zain');
    expect(screen.getByLabelText('Player two')).toHaveValue('zaiduddin');
    expect(screen.getByRole('heading', { name: 'Batting' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Bowling' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Fielding' })).toBeVisible();

    const runsRow = screen.getByText('Runs', { selector: '.compare-label' }).closest('.compare-row') as HTMLElement;
    expect(within(runsRow).getByText('67')).toBeVisible();
    expect(within(runsRow).getByText('45')).toBeVisible();
  });

  it('marks only the favourable value, with an accessible name, and no overall winner', () => {
    renderCompare('?a=zain&b=zaiduddin', DS2627);
    const markers = screen.getAllByRole('img', { name: 'Better value' });
    expect(markers.length).toBeGreaterThan(0);
    // Runs: Zain (67) is better than Zaiduddin (45), so the marker sits in Zain's value cell.
    const runsRow = screen.getByText('Runs', { selector: '.compare-label' }).closest('.compare-row') as HTMLElement;
    expect(within(runsRow).getAllByRole('img', { name: 'Better value' })).toHaveLength(1);
    expect(runsRow.firstElementChild).toHaveClass('is-better');
    expect(screen.queryByText(/winner/i)).toBeNull();
  });

  it('a player who is absent from this season clears that slot in the address', () => {
    // Murtuza has figures in 2025-26 only.
    const navigate = renderCompare('?a=murtuza&b=zain', DS2627);
    expect(navigate).toHaveBeenCalledWith('/compare?b=zain', { replace: true, scroll: false });
  });

  it('a repeated player is removed from the second slot', () => {
    const navigate = renderCompare('?a=zain&b=zain', DS2627);
    expect(navigate).toHaveBeenCalledWith('/compare?a=zain', { replace: true, scroll: false });
  });

  it('keeps a player who exists in the season', () => {
    const navigate = renderCompare('?a=murtuza&b=anas', DS2526);
    expect(navigate).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Player one')).toHaveValue('murtuza');
  });

  it('each selector excludes the player chosen in the other slot', () => {
    renderCompare('?a=zain', DS2627);
    const slotTwo = screen.getByLabelText('Player two');
    expect(within(slotTwo).queryByRole('option', { name: 'Zain' })).toBeNull();
    expect(within(slotTwo).getByRole('option', { name: 'Sameer' })).toBeInTheDocument();
  });

  it('swap exchanges the two players', async () => {
    const user = userEvent.setup();
    const navigate = renderCompare('?a=zain&b=eshan', DS2526);
    await user.click(screen.getByRole('button', { name: 'Swap' }));
    expect(navigate).toHaveBeenLastCalledWith('/compare?a=eshan&b=zain', { replace: true, scroll: false });
  });

  it('clear empties one slot and keeps the other', async () => {
    const user = userEvent.setup();
    const navigate = renderCompare('?a=zain&b=eshan', DS2526);
    const slotOne = screen.getByLabelText('Player one').closest('.compare-slot') as HTMLElement;
    await user.click(within(slotOne).getByRole('button', { name: 'Clear' }));
    expect(navigate).toHaveBeenLastCalledWith('/compare?b=eshan', { replace: true, scroll: false });
  });

  it('choosing a player from the selector writes it to the address', async () => {
    const user = userEvent.setup();
    const navigate = renderCompare('', DS2627);
    await user.selectOptions(screen.getByLabelText('Player one'), 'anas');
    expect(navigate).toHaveBeenLastCalledWith('/compare?a=anas', { replace: true, scroll: false });
  });

  it('an empty slot keeps its selector and shows no dashes down its column', () => {
    renderCompare('?b=zain', DS2627);
    expect(screen.getByLabelText('Player one')).toHaveValue('');
    const runsRow = screen.getByText('Runs', { selector: '.compare-label' }).closest('.compare-row') as HTMLElement;
    expect(runsRow.firstElementChild).toHaveTextContent('');
    expect(runsRow.firstElementChild?.textContent).toBe('');
    expect(within(runsRow).getByText('67')).toBeVisible();
  });

  it('batting-only players have no bowling values shown and no bowling highlight', () => {
    renderCompare('?a=eshan&b=zain', DS2526);
    const wicketsRow = screen.getByText('Wickets', { selector: '.compare-label' }).closest('.compare-row') as HTMLElement;
    expect(wicketsRow.firstElementChild).toHaveTextContent('-');
    expect(within(wicketsRow).queryAllByRole('img', { name: 'Better value' })).toHaveLength(0);
  });
});
