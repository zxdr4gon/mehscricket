import { useEffect, useMemo } from 'react';
import { useRouteContext } from '../app/routeContext';
import { usePreferences } from '../app/usePreferences';
import { CompareSlot, type SlotOption } from '../components/compare/CompareSlot';
import { StatsMessage } from '../components/stats/StatsMessage';
import { StatsPageFrame } from '../components/stats/StatsPageFrame';
import { useSeasonData } from '../data/refresh/useSeasonData';
import {
  compareStat,
  comparisonSearch,
  labelPlayers,
  resolveSlots,
  sectionsFor,
  statsFor,
  type StatComparison,
} from '../domain/cricket/comparison';
import { buildPlayers, filterAndSortPlayers } from '../domain/cricket/players';

function Marker({ side, better }: { side: 'left' | 'right'; better: StatComparison['better'] }) {
  if (better !== side) return null;
  return <span className="compare-better" role="img" aria-label="Better value" />;
}

/** Two players side by side. Selections live in the URL (?a=&b=) and follow the selected season. */
export function ComparePage() {
  const { season } = usePreferences();
  const { dataset, status, error } = useSeasonData();
  const { search, navigate } = useRouteContext();

  const params = new URLSearchParams(search);
  const requestedA = params.get('a');
  const requestedB = params.get('b');

  const players = useMemo(() => (dataset ? buildPlayers(dataset.batting, dataset.bowling) : []), [dataset]);
  const { left, right } = resolveSlots(players, requestedA, requestedB);
  const leftKey = left?.key ?? null;
  const rightKey = right?.key ?? null;

  // Players missing from this season, and a repeated player, are cleared from the address.
  useEffect(() => {
    if (!dataset) return;
    const wanted = comparisonSearch(leftKey, rightKey);
    const current = search === '?' ? '' : search;
    if (wanted !== current) navigate(`/compare${wanted}`, { replace: true, scroll: false });
  }, [dataset, leftKey, rightKey, search, navigate]);

  if (!dataset) {
    return (
      <StatsPageFrame title="Compare players" seasonLabel={season.label}>
        {status === 'error' ? <StatsMessage kind="error" message={error ?? undefined} /> : <StatsMessage kind="loading" />}
      </StatsPageFrame>
    );
  }

  const labels = labelPlayers(players);
  const optionsFor = (excludeKey: string | null): SlotOption[] =>
    filterAndSortPlayers(players, '', 'name')
      .filter((p) => p.key !== excludeKey)
      .map((p) => ({ key: p.key, label: labels.get(p.key) ?? p.name }));

  const choose = (which: 'a' | 'b', key: string | null) => {
    const nextA = which === 'a' ? key : leftKey;
    const nextB = which === 'b' ? key : rightKey;
    navigate(`/compare${comparisonSearch(nextA, nextB === nextA ? null : nextB)}`, { replace: true, scroll: false });
  };

  const swap = () => navigate(`/compare${comparisonSearch(rightKey, leftKey)}`, { replace: true, scroll: false });

  const sections = sectionsFor(left, right);
  const leftName = left ? (labels.get(left.key) ?? left.name) : '';
  const rightName = right ? (labels.get(right.key) ?? right.name) : '';

  return (
    <StatsPageFrame title="Compare players" seasonLabel={season.label}>
      <div className="compare-selectors">
        <CompareSlot
          id="compare-a"
          label="Player one"
          player={left}
          options={optionsFor(rightKey)}
          onChoose={(key) => choose('a', key)}
        />
        <button
          type="button"
          className="text-button compare-swap"
          onClick={swap}
          disabled={!left && !right}
        >
          Swap
        </button>
        <CompareSlot
          id="compare-b"
          label="Player two"
          player={right}
          options={optionsFor(leftKey)}
          onChoose={(key) => choose('b', key)}
        />
      </div>

      {sections.length > 0 && (
        <div className="compare-table">
          <div className="compare-row compare-head">
            <span className="compare-name">{leftName}</span>
            <span />
            <span className="compare-name">{rightName}</span>
          </div>

          {sections.map((section) => (
            <section key={section} className="compare-section" aria-labelledby={`compare-${section.toLowerCase()}`}>
              <h2 id={`compare-${section.toLowerCase()}`} className="compare-section-title">
                {section}
              </h2>
              {statsFor(section).map((stat) => {
                const result = compareStat(left, right, stat);
                return (
                  <div className="compare-row" key={`${section}-${stat.label}`}>
                    <span className={`compare-value${result.better === 'left' ? ' is-better' : ''}`}>
                      <Marker side="left" better={result.better} />
                      {result.leftText}
                    </span>
                    <span className="compare-label">{stat.label}</span>
                    <span className={`compare-value${result.better === 'right' ? ' is-better' : ''}`}>
                      <Marker side="right" better={result.better} />
                      {result.rightText}
                    </span>
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      )}
    </StatsPageFrame>
  );
}
