import { TEAM } from './config/team';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';
import { SEASON_STORAGE_KEY, THEME_STORAGE_KEY } from './app/preferences';
import { SEASONS } from './config/seasons';

describe('App shell', () => {
  it('renders the home page in the dark theme by default', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: TEAM.name })).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('offers only configured seasons and defaults to the latest', () => {
    render(<App />);
    const select = screen.getByLabelText('Season');
    const values = within(select)
      .getAllByRole('option')
      .map((option) => (option as HTMLOptionElement).value);
    expect(values).toEqual(SEASONS.map((season) => season.id));
    expect(select).toHaveValue(SEASONS[0].id);
  });

  it('toggles the theme and saves the choice', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Switch to light theme' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument();
  });

  it('saves a season change', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText('Season'), SEASONS[1].id);
    expect(screen.getByLabelText('Season')).toHaveValue(SEASONS[1].id);
    expect(window.localStorage.getItem(SEASON_STORAGE_KEY)).toBe(SEASONS[1].id);
  });

  it('navigates between pages and keeps the selected season', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(SEASON_STORAGE_KEY, SEASONS[1].id);
    render(<App />);
    await user.click(screen.getByRole('link', { name: 'Batting' }));
    // The statistics pages load on demand, so wait for the page heading.
    expect(await screen.findByRole('heading', { level: 1, name: 'Batting' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/batting');
    expect(screen.getByLabelText('Season')).toHaveValue(SEASONS[1].id);
    expect(screen.getByRole('link', { name: 'Batting' })).toHaveAttribute('aria-current', 'page');
  });

  it('shows a not-found message for unknown addresses', () => {
    window.history.replaceState(null, '', '/does-not-exist');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
  });
});
