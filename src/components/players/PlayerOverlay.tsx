import { useEffect, useRef } from 'react';
import { handleInternalLink } from '../../app/internalLink';
import { useRouteContext } from '../../app/routeContext';
import { displayValue, type ParsedValue } from '../../domain/cricket/values';
import type { PlayerProfile } from '../../domain/cricket/players';
import { PlayerAvatar } from './PlayerAvatar';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface PlayerOverlayProps {
  /** The player in the selected season, or null when the link names someone not in it. */
  profile: PlayerProfile | null;
  /** The key from the link, shown in the "not in this season" message. */
  missingKey: string | null;
  seasonLabel: string;
  onClose: () => void;
}

function Figure({ label, cell }: { label: string; cell: ParsedValue<number> | null }) {
  return (
    <div className="player-figure">
      <dt>{label}</dt>
      <dd>{cell ? displayValue(cell) : '-'}</dd>
    </div>
  );
}

function displayName(missingKey: string): string {
  return missingKey.replace(/#.*$/, '').replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Player profile dialog. Full screen on phones, a large panel on desktop (CSS). Focus moves into
 * the dialog, Tab stays inside it, Escape closes it and focus returns to the element that opened it.
 */
export function PlayerOverlay({ profile, missingKey, seasonLabel, onClose }: PlayerOverlayProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      opener?.focus();
    };
  }, []);

  const { navigate } = useRouteContext();
  const titleId = 'player-dialog-title';
  const batting = profile?.batting ?? null;
  const bowling = profile?.bowling ?? null;
  const compareTarget = profile ? `/compare?a=${encodeURIComponent(profile.key)}` : '/compare';
  const cardTarget = profile ? `/card?player=${encodeURIComponent(profile.key)}` : '/card';
  // Average is shown as "-" when no wickets were taken, even if the sheet has a figure.
  const bowlingAverage =
    bowling && bowling.wickets.kind === 'value' && bowling.wickets.value === 0 ? null : bowling?.average ?? null;

  return (
    <div
      className="player-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} className="player-dialog">
        <div className="player-dialog-head">
          <h2 id={titleId}>{profile ? profile.name : displayName(missingKey ?? 'Player')}</h2>
          <button ref={closeRef} type="button" className="icon-button" onClick={onClose} aria-label="Close player profile">
            ×
          </button>
        </div>

        {profile && (
          <div className="player-dialog-body">
            <section className="player-section" aria-label="Identity">
              <div className="player-identity">
                <PlayerAvatar name={profile.name} photoUrl={profile.photoUrl} size="large" />
                <div>
                  {profile.role !== 'Neither' && <p className="player-role">{profile.role}</p>}
                  <p className="page-meta">Season {seasonLabel}</p>
                  <a
                    className="text-button compare-from-profile"
                    href={compareTarget}
                    onClick={(event) => handleInternalLink(event, compareTarget, navigate, { scroll: false })}
                  >
                    Compare
                  </a>
                  <a
                    className="text-button compare-from-profile"
                    href={cardTarget}
                    onClick={(event) => handleInternalLink(event, cardTarget, navigate, { scroll: false })}
                  >
                    Create card
                  </a>
                </div>
              </div>
            </section>

            {profile.battingPlayed && batting && (
              <section className="player-section" aria-labelledby="player-batting">
                <h3 id="player-batting">Batting</h3>
                <dl className="player-figures">
                  <Figure label="Matches" cell={batting.matches} />
                  <Figure label="Innings" cell={batting.innings} />
                  <Figure label="Runs" cell={batting.runs} />
                  <Figure label="Balls" cell={batting.balls} />
                  <Figure label="Strike rate" cell={batting.strikeRate} />
                  <Figure label="Average" cell={batting.average} />
                  <Figure label="Not outs" cell={batting.notOuts} />
                  <Figure label="Highest score" cell={batting.highScore} />
                  <Figure label="Fours" cell={batting.fours} />
                  <Figure label="Sixes" cell={batting.sixes} />
                </dl>
              </section>
            )}

            {profile.bowlingPlayed && bowling && (
              <section className="player-section" aria-labelledby="player-bowling">
                <h3 id="player-bowling">Bowling</h3>
                <dl className="player-figures">
                  <Figure label="Matches" cell={bowling.matches} />
                  <Figure label="Innings" cell={bowling.innings} />
                  <Figure label="Wickets" cell={bowling.wickets} />
                  <Figure label="Overs" cell={bowling.overs} />
                  <Figure label="Runs conceded" cell={bowling.runsConceded} />
                  <Figure label="Economy" cell={bowling.economy} />
                  <div className="player-figure">
                    <dt>Average</dt>
                    <dd>{bowlingAverage ? displayValue(bowlingAverage) : '-'}</dd>
                  </div>
                  <Figure label="Strike rate" cell={bowling.strikeRate} />
                </dl>
              </section>
            )}

            <section className="player-section" aria-labelledby="player-fielding">
              <h3 id="player-fielding">Fielding</h3>
              <dl className="player-figures">
                <Figure label="Catches" cell={batting?.catches ?? null} />
              </dl>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
