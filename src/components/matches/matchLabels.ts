import type { MatchResult } from '../../domain/cricket/result';

export const RESULT_LABEL: Record<MatchResult, string> = {
  WIN: 'Won',
  LOSS: 'Lost',
  TIE: 'Tied',
  'NO RESULT': 'No result',
};

export const RESULT_CLASS: Record<MatchResult, string> = {
  WIN: 'is-win',
  LOSS: 'is-loss',
  TIE: 'is-tie',
  'NO RESULT': '',
};
