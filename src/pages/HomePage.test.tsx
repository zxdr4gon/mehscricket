import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import battingCsv2526 from '../data/fixtures/real/batting-2025-26.csv?raw';
import battingCsv2627 from '../data/fixtures/real/batting-2026-27.csv?raw';
import bowlingCsv2526 from '../data/fixtures/real/bowling-2025-26.csv?raw';
import bowlingCsv2627 from '../data/fixtures/real/bowling-2026-27.csv?raw';
import matchesCsv2526 from '../data/fixtures/real/matches-2025-26.csv?raw';
import matchesCsv2627 from '../data/fixtures/real/matches-2026-27.csv?raw';
import { TestRoute } from '../app/testRoute';
import { PreferencesContext, type PreferencesValue } from '../app/preferencesContext';
import { SEASONS } from '../config/seasons';
import { TEAM } from '../config/team';
import { SeasonDataContext, type SeasonDataValue } from '../data/refresh/seasonDataContext';
import { parseSeasonDataset } from '../data/parsing/parseSeason';
import type { SeasonDataset } from '../data/types';
import { HomePage } from './HomePage';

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
    lastUpdated: DATASET_2627.loadedAt,
    refreshing: false,
    error: null,
    refresh: () => {},
    datasetFor: () => null,
    requestSeason: () => {},
    ...overrides,
  };
}

function renderHome(seasonIndex = 0, value: SeasonDataValue = data()) {
  return render(
    <TestRoute>
    <PreferencesContext.Provider value={preferences(seasonIndex)}>
      <SeasonDataContext.Provider value={value}>
        <HomePage />
      </SeasonDataContext.Provider>
    </PreferencesContext.Provider>
    </TestRoute>,
  );
}

function tileValue(label: string): string | null {
  const tile = screen.getByText(label, { selector: '.stat-label' }).parentElement as HTMLElement;
  return tile.querySelector('.stat-value')?.textContent ?? null;
}

describe('Homepage (2026-27)', () => {
  it('shows the official team name as the hero heading and the season', () => {
    renderHome();
    expect(screen.getByRole('heading', { level: 1, name: TEAM.name })).toBeInTheDocument();
    expect(screen.getByText('Season 2026-27')).toBeInTheDocument();
  });

  it('shows the team record from the Result column (two wins)', () => {
    renderHome();
    const record = screen.getByLabelText('Season record');
    expect(within(record).getByText('Won').parentElement).toHaveTextContent('Won 2');
    expect(within(record).getByText('Lost').parentElement).toHaveTextContent('Lost 0');
  });

  it('overview tiles use real totals: 2 matches, 180 runs, 18 wickets', () => {
    renderHome();
    expect(tileValue('Matches')).toBe('2');
    expect(tileValue('Won')).toBe('2');
    expect(tileValue('Lost')).toBe('0');
    expect(tileValue('Total runs')).toBe('180');
    expect(tileValue('Total wickets')).toBe('18');
  });

  it('top run scorers and top wicket takers lead with Zain', () => {
    renderHome();
    const runs = screen.getByRole('heading', { name: 'Top run scorers' }).parentElement as HTMLElement;
    expect(within(runs).getAllByRole('listitem')[0]).toHaveTextContent('Zain');
    const wickets = screen.getByRole('heading', { name: 'Top wicket takers' }).parentElement as HTMLElement;
    expect(within(wickets).getAllByRole('listitem')[0]).toHaveTextContent('Zain');
  });

  it('recent matches list newest first with results', () => {
    renderHome();
    const items = screen.getByRole('heading', { name: 'Recent matches' }).parentElement?.querySelectorAll('.match-item') ?? [];
    expect(items.length).toBe(2);
    expect(items[0]).toHaveTextContent('Niles West');
    expect(items[0]).toHaveTextContent('Won');
  });

  it('season records name the record holder (Zain, 35 highest score)', () => {
    renderHome();
    const records = screen.getByRole('heading', { name: 'Season records' }).parentElement as HTMLElement;
    expect(records.querySelector('.record-tile')).toBeTruthy();
    expect(within(records).getByText('Highest score').parentElement).toHaveTextContent('35');
  });

  it('shows no instructional helper text', () => {
    renderHome();
    expect(screen.queryByText(/coming soon/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/select a column/i)).not.toBeInTheDocument();
  });
});

describe('Homepage (2025-26)', () => {
  it('shows five recorded losses and zero wins', () => {
    renderHome(1, data({ dataset: DATASET_2526 }));
    const record = screen.getByLabelText('Season record');
    expect(within(record).getByText('Lost').parentElement).toHaveTextContent('Lost 5');
    expect(within(record).getByText('Won').parentElement).toHaveTextContent('Won 0');
    expect(tileValue('Lost')).toBe('5');
  });
});

describe('Homepage states', () => {
  it('shows a loading message while data loads', () => {
    renderHome(0, data({ dataset: null, status: 'loading' }));
    expect(screen.getByRole('status')).toHaveTextContent('Loading statistics');
  });

  it('shows the error message with a retry button when data fails', () => {
    renderHome(0, data({ dataset: null, status: 'error', error: 'The statistics couldn\'t be loaded. Check your connection and try again.' }));
    expect(screen.getByRole('alert')).toHaveTextContent('couldn\'t be loaded');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
