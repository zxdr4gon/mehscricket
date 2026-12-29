import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import battingCsv2627 from '../data/fixtures/real/batting-2026-27.csv?raw';
import bowlingCsv2627 from '../data/fixtures/real/bowling-2026-27.csv?raw';
import matchesCsv2627 from '../data/fixtures/real/matches-2026-27.csv?raw';
import { PreferencesContext, type PreferencesValue } from '../app/preferencesContext';
import { TestRoute } from '../app/testRoute';
import { SEASONS } from '../config/seasons';
import { parseSeasonDataset } from '../data/parsing/parseSeason';
import { SeasonDataContext, type SeasonDataValue } from '../data/refresh/seasonDataContext';
import type { SeasonDataset } from '../data/types';
import { CardPage } from './CardPage';

const LOADED = '2026-12-29T10:00:00.000Z';
const DS2627: SeasonDataset = parseSeasonDataset(
  '2026-27',
  { batting: battingCsv2627, bowling: bowlingCsv2627, matches: matchesCsv2627 },
  LOADED,
);

function preferences(): PreferencesValue {
  return {
    theme: 'dark',
    setTheme: () => {},
    toggleTheme: () => {},
    season: SEASONS[0],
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

function renderCard(search: string, navigate = vi.fn()) {
  render(
    <TestRoute path="/card" search={search} navigate={navigate}>
      <PreferencesContext.Provider value={preferences()}>
        <SeasonDataContext.Provider value={data(DS2627)}>
          <CardPage />
        </SeasonDataContext.Provider>
      </PreferencesContext.Provider>
    </TestRoute>,
  );
  return navigate;
}

describe('CardPage', () => {
  beforeEach(() => {
    // jsdom has no 2D drawing; the preview simply does not draw in these tests.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('asks for a player when none is chosen, and shows no card', () => {
    renderCard('');
    expect(screen.getByLabelText('Player')).toHaveValue('');
    expect(screen.queryByRole('img', { name: /player card/i })).not.toBeInTheDocument();
  });

  it('shows the card for the player in the address, with a download button', () => {
    renderCard('?player=zain');
    expect(screen.getByRole('img', { name: 'Player card for Zain' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download PNG' })).toBeInTheDocument();
  });

  it('writes the chosen player into the address', async () => {
    const user = userEvent.setup();
    const navigate = renderCard('');
    await user.selectOptions(screen.getByLabelText('Player'), 'zain');
    expect(navigate).toHaveBeenCalledWith('/card?player=zain', { replace: true, scroll: false });
  });

  it('switches to manual entry through the address', async () => {
    const user = userEvent.setup();
    const navigate = renderCard('');
    await user.click(screen.getByRole('button', { name: 'Enter manually' }));
    expect(navigate).toHaveBeenCalledWith('/card?mode=manual', { replace: true, scroll: false });
  });

  it('builds the manual card from what is typed, with no player from the spreadsheet', async () => {
    const user = userEvent.setup();
    renderCard('?mode=manual');
    expect(screen.getByRole('img', { name: 'Player card' })).toBeInTheDocument();

    await user.type(screen.getByLabelText('Name'), 'Test Player');
    expect(screen.getByRole('img', { name: 'Player card for Test Player' })).toBeInTheDocument();
  });

  it('offers manual entry fields for batting, bowling and catches', () => {
    renderCard('?mode=manual');
    expect(screen.getByRole('group', { name: 'Batting' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Bowling' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Fielding' })).toBeInTheDocument();
  });
});
