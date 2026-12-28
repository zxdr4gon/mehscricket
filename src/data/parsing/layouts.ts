/**
 * Exact published sheet layouts (docs/07-data-architecture-and-google-sheets.md).
 * Row numbers are 1-based, as shown in Google Sheets. Column letters are the sheet's letters.
 * Column A is a blank spacer in every sheet.
 *
 * The MatchHistory Notes column (J) is intentionally NOT listed anywhere in this file.
 */

export interface ColumnSpec {
  letter: string;
  /** Expected header text in the header row (compared case-insensitively). */
  label: string;
  /** Other header texts accepted for the same column (the spreadsheet's actual wording). */
  aliases?: readonly string[];
  /** Internal field name used by the parser. */
  field: string;
}

export interface SheetLayout {
  headerRow: number;
  dataStartRow: number;
  columns: readonly ColumnSpec[];
}

export const BATTING_LAYOUT: SheetLayout = {
  headerRow: 3,
  dataStartRow: 5,
  columns: [
    { letter: 'B', label: 'Player', field: 'player' },
    { letter: 'C', label: 'Matches', field: 'matches' },
    { letter: 'D', label: 'Innings', field: 'innings' },
    { letter: 'E', label: 'Runs', field: 'runs' },
    { letter: 'F', label: 'Balls', field: 'balls' },
    { letter: 'G', label: 'S/R', field: 'strikeRate' },
    { letter: 'H', label: 'Ave', field: 'average' },
    { letter: 'I', label: 'NO', field: 'notOuts' },
    { letter: 'J', label: '4s', field: 'fours' },
    { letter: 'K', label: '6s', field: 'sixes' },
    { letter: 'L', label: '10s', field: 'tens' },
    { letter: 'M', label: 'HS', field: 'highScore' },
    { letter: 'N', label: 'Catches', field: 'catches' },
    { letter: 'O', label: 'Photo URL', aliases: ['Photo'], field: 'photoUrl' },
  ],
};

export const BOWLING_LAYOUT: SheetLayout = {
  headerRow: 2,
  dataStartRow: 4,
  columns: [
    { letter: 'B', label: 'Player', field: 'player' },
    { letter: 'C', label: 'Matches', field: 'matches' },
    { letter: 'D', label: 'Innings', field: 'innings' },
    { letter: 'E', label: 'Wickets', field: 'wickets' },
    { letter: 'F', label: 'Balls', field: 'balls' },
    { letter: 'G', label: 'Overs', field: 'overs' },
    { letter: 'H', label: 'Runs conceded', aliases: ['Runs'], field: 'runsConceded' },
    { letter: 'I', label: 'Economy', field: 'economy' },
    { letter: 'J', label: 'Ave', field: 'average' },
    { letter: 'K', label: 'S/R', field: 'strikeRate' },
  ],
};

export const MATCHES_LAYOUT: SheetLayout = {
  headerRow: 2,
  dataStartRow: 4,
  columns: [
    { letter: 'C', label: 'Date', field: 'date' },
    { letter: 'D', label: 'Opponent', field: 'opponent' },
    { letter: 'E', label: 'Result', field: 'result' },
    { letter: 'F', label: 'Score', field: 'score' },
    { letter: 'G', label: 'Overs', field: 'overs' },
    { letter: 'H', label: 'Opp. Score', field: 'opponentScore' },
    { letter: 'I', label: 'Opp. Overs', field: 'opponentOvers' },
  ],
};

/** Zero-based array index for a column letter ("A" = 0, "B" = 1, ...). */
export function columnIndex(letter: string): number {
  return letter.toUpperCase().charCodeAt(0) - 'A'.charCodeAt(0);
}
