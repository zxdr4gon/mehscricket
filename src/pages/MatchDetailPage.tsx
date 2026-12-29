import { useEffect } from 'react';
import { handleInternalLink } from '../app/internalLink';
import { useRouteContext } from '../app/routeContext';
import { usePreferences } from '../app/usePreferences';
import { RESULT_CLASS, RESULT_LABEL } from '../components/matches/matchLabels';
import { formatLongDate } from '../domain/cricket/matchDates';
import { StatsMessage } from '../components/stats/StatsMessage';
import { SEASONS, type SeasonConfig } from '../config/seasons';
import { TEAM } from '../config/team';
import { useSeasonData } from '../data/refresh/useSeasonData';
import type { MatchRecord } from '../data/types';
import { matchConflicts, recordedFields, type MatchConflict } from '../domain/cricket/matchConflicts';
import { findMatchById, matchIdsByRow } from '../domain/cricket/matchIds';
import { orderMatches } from '../domain/cricket/matchSeries';
import { ballsToOvers } from '../domain/cricket/overs';
import type { ScoreParts } from '../domain/cricket/score';
import type { ParsedValue } from '../domain/cricket/values';

interface MatchDetailPageProps {
  matchId: string;
}

function oversText(overs: ParsedValue<number>): string {
  return overs.kind === 'value' ? ballsToOvers(overs.value) : '-';
}

function scoreText(score: ScoreParts): string {
  return score.text || '-';
}

interface ConflictNotice {
  season: SeasonConfig;
  conflict: MatchConflict;
}

function ConflictWarning({ notice, ownLabel, own }: { notice: ConflictNotice; ownLabel: string; own: MatchRecord }) {
  const mine = recordedFields(own);
  const theirs = recordedFields(notice.conflict.other);
  const headingId = `conflict-${notice.season.id}`;
  return (
    <aside className="data-warning" aria-labelledby={headingId}>
      <h2 id={headingId} className="data-warning-title">
        Recorded differently in the {notice.season.label} season
      </h2>
      <p>Each season shows its own sheet figures. Nothing has been changed or chosen between them.</p>
      <table className="conflict-table">
        <thead>
          <tr>
            <th scope="col">Field</th>
            <th scope="col">{ownLabel}</th>
            <th scope="col">{notice.season.label}</th>
          </tr>
        </thead>
        <tbody>
          {notice.conflict.differences.map((field) => (
            <tr key={field}>
              <th scope="row">{field}</th>
              <td>{mine[field] || '-'}</td>
              <td>{theirs[field] || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </aside>
  );
}

export function MatchDetailPage({ matchId }: MatchDetailPageProps) {
  const { season } = usePreferences();
  const { dataset, status, error, datasetFor, requestSeason } = useSeasonData();
  const { navigate } = useRouteContext();
  const seasonId = season.id;

  // Other seasons are needed only to flag cross-season conflicts. Load them on demand.
  useEffect(() => {
    for (const other of SEASONS) {
      if (other.id !== seasonId && datasetFor(other.id) === null) requestSeason(other.id);
    }
  }, [seasonId, datasetFor, requestSeason]);

  const backLink = (
    <p className="page-back">
      <a href="/matches" onClick={(event) => handleInternalLink(event, '/matches', navigate)}>
        ← All matches
      </a>
    </p>
  );

  if (!dataset) {
    return (
      <section className="stats-page" aria-labelledby="page-title">
        {backLink}
        <h1 id="page-title" className="page-title">
          Match
        </h1>
        {status === 'error' ? (
          <StatsMessage kind="error" message={error ?? undefined} />
        ) : (
          <StatsMessage kind="loading" />
        )}
      </section>
    );
  }

  const match = findMatchById(dataset.matches, matchId);
  if (!match) {
    return (
      <section className="stats-page" aria-labelledby="page-title">
        {backLink}
        <h1 id="page-title" className="page-title">
          Match not found
        </h1>
        <p className="page-meta">Season {season.label}</p>
        <p>This match isn't recorded in the {season.label} season.</p>
      </section>
    );
  }

  const ids = matchIdsByRow(dataset.matches);
  const notices: ConflictNotice[] = [];
  for (const other of SEASONS) {
    if (other.id === seasonId) continue;
    const otherData = datasetFor(other.id);
    if (!otherData) continue;
    const conflict = matchConflicts(dataset.matches, otherData.matches, other.id).get(match.row);
    if (conflict) notices.push({ season: other, conflict });
  }

  const dated = orderMatches(dataset.matches, 'oldest').filter((m) => m.date !== null);
  const index = dated.findIndex((m) => m.row === match.row);
  const previous = index > 0 ? dated[index - 1] : null;
  const next = index >= 0 && index < dated.length - 1 ? dated[index + 1] : null;
  const result = match.result.kind === 'value' ? match.result.value : null;
  const opponent = match.opponent ?? 'Opponent not recorded';

  return (
    <section className="stats-page match-detail" aria-labelledby="page-title">
      {backLink}
      <header className="page-hero">
        <h1 id="page-title" className="page-title">
          v {match.opponent ?? 'Opponent not recorded'}
        </h1>
        <p className="page-meta">
          {formatLongDate(match.date)} · Season {season.label}
        </p>
        {result && <span className={`result-pill ${RESULT_CLASS[result]}`}>{RESULT_LABEL[result]}</span>}
      </header>

      <div className="score-grid">
        <article className="score-panel">
          <h2 className="score-team">{TEAM.name}</h2>
          <p className="score-figure">{scoreText(match.score)}</p>
          <p className="score-overs">Overs: {oversText(match.overs)}</p>
        </article>
        <article className="score-panel">
          <h2 className="score-team">{opponent}</h2>
          <p className="score-figure">{scoreText(match.opponentScore)}</p>
          <p className="score-overs">Overs: {oversText(match.opponentOvers)}</p>
        </article>
      </div>

      {notices.map((notice) => (
        <ConflictWarning key={notice.season.id} notice={notice} ownLabel={season.label} own={match} />
      ))}

      <p className="data-note">Player figures for this match are not recorded in the source.</p>

      <nav className="match-pager" aria-label="Other matches this season">
        {previous ? (
          <a
            href={`/matches/${ids.get(previous.row)}`}
            onClick={(event) => handleInternalLink(event, `/matches/${ids.get(previous.row)}`, navigate)}
          >
            ← {previous.opponent ?? 'Previous match'}
          </a>
        ) : (
          <span />
        )}
        {next ? (
          <a
            href={`/matches/${ids.get(next.row)}`}
            onClick={(event) => handleInternalLink(event, `/matches/${ids.get(next.row)}`, navigate)}
          >
            {next.opponent ?? 'Next match'} →
          </a>
        ) : (
          <span />
        )}
      </nav>
    </section>
  );
}
