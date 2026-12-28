import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PreferencesProvider } from '../../app/PreferencesProvider';
import { SEASONS } from '../../config/seasons';
import { syntheticTexts } from '../../test/csvBuilders';
import { SeasonDataProvider } from './SeasonDataProvider';
import { useSeasonData } from './useSeasonData';

function Probe() {
  const { dataset, lastUpdated, error, refresh, refreshing } = useSeasonData();
  return (
    <div>
      <p data-testid="rows">{dataset ? dataset.batting.length : 'none'}</p>
      <p data-testid="updated">{lastUpdated ?? 'never'}</p>
      <p data-testid="error">{error ?? ''}</p>
      <p data-testid="refreshing">{refreshing ? 'yes' : 'no'}</p>
      <button type="button" onClick={refresh}>
        go
      </button>
    </div>
  );
}

function renderProvider() {
  return render(
    <PreferencesProvider>
      <SeasonDataProvider path="/">
        <Probe />
      </SeasonDataProvider>
    </PreferencesProvider>,
  );
}

/** Serves the synthetic texts for the default season's URLs. */
function mockNetwork(options: { batting?: string; fail?: boolean }) {
  const season = SEASONS[0].sources;
  const texts = syntheticTexts();
  const fetchMock = vi.fn(async (url: string) => {
    if (options.fail) throw new TypeError('Failed to fetch');
    const body =
      url === season.batting
        ? (options.batting ?? texts.batting)
        : url === season.bowling
          ? texts.bowling
          : url === season.matches
            ? texts.matches
            : null;
    if (body === null) return new Response('not found', { status: 404 });
    return new Response(body, { status: 200 });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('SeasonDataProvider', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('loads the selected season and shows a last-updated time', async () => {
    mockNetwork({});
    renderProvider();
    await waitFor(() => expect(screen.getByTestId('rows')).toHaveTextContent('1'));
    expect(screen.getByTestId('updated')).not.toHaveTextContent('never');
    expect(screen.getByTestId('error')).toBeEmptyDOMElement();
  });

  it('keeps the last good data and shows a friendly message when a refresh fails', async () => {
    mockNetwork({});
    renderProvider();
    await waitFor(() => expect(screen.getByTestId('rows')).toHaveTextContent('1'));
    const updatedBefore = screen.getByTestId('updated').textContent;

    mockNetwork({ fail: true });
    await userEvent.setup().click(screen.getByRole('button', { name: 'go' }));

    await waitFor(() =>
      expect(screen.getByTestId('error')).toHaveTextContent('Showing the last loaded figures'),
    );
    expect(screen.getByTestId('rows')).toHaveTextContent('1');
    expect(screen.getByTestId('updated')).toHaveTextContent(updatedBefore ?? '');
    expect(screen.getByTestId('error').textContent).not.toMatch(/TypeError|Failed to fetch/);
  });

  it('reports a clear error when nothing has ever loaded', async () => {
    mockNetwork({ fail: true });
    renderProvider();
    await waitFor(() =>
      expect(screen.getByTestId('error')).toHaveTextContent("couldn't be loaded"),
    );
    expect(screen.getByTestId('rows')).toHaveTextContent('none');
  });

  it('fetches the three sources for the season, and no others', async () => {
    const fetchMock = mockNetwork({});
    renderProvider();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    const called = fetchMock.mock.calls.map((call) => call[0]);
    expect(called).toEqual([SEASONS[0].sources.batting, SEASONS[0].sources.bowling, SEASONS[0].sources.matches]);
  });

  it('skips the quiet refresh while the page is hidden', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const fetchMock = mockNetwork({});
    renderProvider();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    const hidden = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    await act(async () => {
      vi.advanceTimersByTime(5 * 60 * 1000 + 1);
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    hidden.mockRestore();
  });
});
