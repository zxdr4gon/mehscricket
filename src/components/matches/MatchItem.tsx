import { useRouteContext } from '../../app/routeContext';
import { handleInternalLink } from '../../app/internalLink';
import type { MatchRecord } from '../../data/types';
import { formatMatchDate } from '../../domain/cricket/matchDates';
import { RESULT_CLASS, RESULT_LABEL } from './matchLabels';

interface MatchListItemProps {
  match: MatchRecord;
  /** When set, the whole row links to the match detail page. */
  href?: string;
}

export function MatchListItem({ match, href }: MatchListItemProps) {
  const { navigate } = useRouteContext();
  const date = formatMatchDate(match.date);
  const result = match.result.kind === 'value' ? match.result.value : null;
  const resultPill = (
    <span className={`result-pill ${result ? RESULT_CLASS[result] : ''}`.trim()}>
      {result ? RESULT_LABEL[result] : '-'}
    </span>
  );
  const body = (
    <>
      <div className="match-date" aria-label={match.date ?? 'Date not recorded'}>
        <b>{date.day}</b>
        <span>{date.month}</span>
      </div>
      <div className="match-body">
        <p className="match-opponent">{match.opponent ?? 'Opponent not recorded'}</p>
        <p className="match-scores">
          <span>{match.score.text || '-'}</span>
          <span aria-hidden="true">v</span>
          <span>{match.opponentScore.text || '-'}</span>
        </p>
      </div>
      {resultPill}
    </>
  );

  if (!href) return <li className="match-item">{body}</li>;
  return (
    <li className="match-item match-item-linked">
      <a className="match-item-link" href={href} onClick={(event) => handleInternalLink(event, href, navigate)}>
        {body}
      </a>
    </li>
  );
}
