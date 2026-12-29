import { describe, expect, it } from 'vitest';
import batting2526 from '../../data/fixtures/real/batting-2025-26.csv?raw';
import batting2627 from '../../data/fixtures/real/batting-2026-27.csv?raw';
import bowling2526 from '../../data/fixtures/real/bowling-2025-26.csv?raw';
import bowling2627 from '../../data/fixtures/real/bowling-2026-27.csv?raw';
import matches2526 from '../../data/fixtures/real/matches-2025-26.csv?raw';
import matches2627 from '../../data/fixtures/real/matches-2026-27.csv?raw';
import { parseBattingSheet, parseBowlingSheet, parseMatchesSheet } from '../../data/parsing/parseSeason';
import { matchConflicts } from './matchConflicts';
import { findMatchById, matchIdsByRow, slugify } from './matchIds';
import { matchPoints, resultCounts } from './matchSeries';
import { displayPhotoUrl, initialsFor } from './photos';
import { buildPlayers, filterAndSortPlayers, playerKey } from './players';

const m2627 = parseMatchesSheet(matches2627, []);
const m2526 = parseMatchesSheet(matches2526, []);
const b2627 = parseBattingSheet(batting2627, []);
const b2526 = parseBattingSheet(batting2526, []);
const w2627 = parseBowlingSheet(bowling2627, []);
const w2526 = parseBowlingSheet(bowling2526, []);

describe('match IDs', () => {
  it('slugifies opponent names', () => {
    expect(slugify('Lake Park')).toBe('lake-park');
    expect(slugify('Abdul & Co.')).toBe('abdul-and-co');
    expect(slugify('  Élk Grove  ')).toBe('elk-grove');
  });

  it('uses date plus opponent', () => {
    const ids = matchIdsByRow(m2627);
    expect([...ids.values()].sort()).toEqual(['2026-03-23-lake-park', '2026-11-07-niles-west']);
    expect(findMatchById(m2627, '2026-11-07-niles-west')?.opponent).toBe('Niles West');
    expect(findMatchById(m2627, 'no-such-match')).toBeNull();
  });

  it('adds a suffix to collisions in sheet order', () => {
    const base = m2627[0];
    const ids = matchIdsByRow([base, { ...base, row: base.row + 100 }]);
    expect([...ids.values()]).toEqual([`${base.date}-${slugify(base.opponent!)}`, `${base.date}-${slugify(base.opponent!)}-2`]);
  });
});

describe('cross-season conflicts', () => {
  it('2026-27 matches that 2025-26 records differently are flagged, with what differs', () => {
    const conflicts = matchConflicts(m2627, m2526, '2025-26');
    expect(conflicts.size).toBe(2);
    const niles = m2627.find((m) => m.opponent === 'Niles West')!;
    const c = conflicts.get(niles.row)!;
    expect(c.otherSeasonId).toBe('2025-26');
    expect(c.differences).toEqual(expect.arrayContaining(['Result', 'Opponent score']));
    expect(c.other.result).toMatchObject({ kind: 'value', value: 'LOSS' });
  });

  it('matches only one season records are not flagged', () => {
    expect(matchConflicts(m2526.slice(0, 1), [], '2026-27').size).toBe(0);
  });
});

describe('photos and initials', () => {
  it('converts GitHub blob links to raw image URLs', () => {
    expect(displayPhotoUrl('https://github.com/owner/repo/blob/main/photos/zain.jpg')).toBe(
      'https://raw.githubusercontent.com/owner/repo/main/photos/zain.jpg',
    );
  });

  it('keeps other http(s) URLs and rejects anything else', () => {
    expect(displayPhotoUrl('https://example.com/a.png')).toBe('https://example.com/a.png');
    expect(displayPhotoUrl('javascript:alert(1)')).toBeNull();
    expect(displayPhotoUrl('not a url')).toBeNull();
    expect(displayPhotoUrl('')).toBeNull();
    expect(displayPhotoUrl(null)).toBeNull();
  });

  it('initials: first and last names, or two letters for a single word', () => {
    expect(initialsFor('Abdul Rahman')).toBe('AR');
    expect(initialsFor('Zain')).toBe('ZA');
    expect(initialsFor('  Eshan  ')).toBe('ES');
    expect(initialsFor('')).toBe('?');
  });
});

describe('player directory', () => {
  it('2026-27: 4 players; Zain bats and bowls', () => {
    const players = buildPlayers(b2627, w2627);
    expect(players).toHaveLength(4);
    expect(players.find((p) => p.name === 'Zain')?.role).toBe('Batting & Bowling');
  });

  it('2025-26: 13 players, trailing spaces trimmed, batting-only players labelled Batting', () => {
    const players = buildPlayers(b2526, w2526);
    expect(players).toHaveLength(13);
    expect(players.some((p) => p.name !== p.name.trim())).toBe(false);
    expect(players.find((p) => p.name === 'Eshan')?.role).toBe('Batting');
    expect(players.find((p) => p.name === 'Abdul Rahman')?.role).toBe('Batting & Bowling');
  });

  it('linking is by trimmed, case-insensitive name', () => {
    expect(playerKey('  Zain  ')).toBe(playerKey('zain'));
  });

  it('duplicate names are kept separate and flagged, not merged', () => {
    const row = b2627[0];
    const players = buildPlayers([row, { ...row, runs: row.runs }], []);
    expect(players).toHaveLength(2);
    expect(players.every((p) => p.ambiguous)).toBe(true);
  });

  it('search and sort work together: "zai" sorted by runs puts Zain (67) before Zaiduddin (45)', () => {
    const players = buildPlayers(b2627, w2627);
    const result = filterAndSortPlayers(players, 'zai', 'runs');
    expect(result.map((p) => p.name)).toEqual(['Zain', 'Zaiduddin']);
  });

  it('blank headline values sort last in both views', () => {
    const players = buildPlayers(b2526, w2526);
    const byWickets = filterAndSortPlayers(players, '', 'wickets');
    const last = byWickets[byWickets.length - 1];
    expect(last.bowling?.wickets.kind).not.toBe('value');
  });

  it('an empty query returns everyone', () => {
    expect(filterAndSortPlayers(buildPlayers(b2627, w2627), '   ', 'name')).toHaveLength(4);
  });

});

describe('match series (homepage charts)', () => {
  it('2026-27 points are chronological and use the sheet values', () => {
    const points = matchPoints(m2627);
    expect(points.map((p) => p.label)).toEqual(['Mar 23', 'Nov 7']);
    expect(points[0]).toMatchObject({ runsScored: 45, wicketsTaken: 10 });
    expect(points[1]).toMatchObject({ runsScored: 60, runsConceded: 54, wicketsTaken: 9 });
  });

  it('result counts use recorded results only', () => {
    expect(resultCounts(m2627)).toEqual([
      { label: 'Won', count: 2 },
      { label: 'Lost', count: 0 },
      { label: 'Tied', count: 0 },
      { label: 'No result', count: 0 },
    ]);
    expect(resultCounts(m2526).find((r) => r.label === 'Lost')?.count).toBe(5);
  });
});
