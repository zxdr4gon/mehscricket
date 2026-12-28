import { describe, expect, it } from 'vitest';
import { ballsToOvers, parseOvers } from './overs';
import { parseScore } from './score';
import { mapMatchResult } from './result';
import { displayValue, parseNumber } from './values';

describe('overs notation', () => {
  it('reads 6.2 as 6 overs and 2 balls (38 balls), not 6.2 decimal overs', () => {
    const parsed = parseOvers('6.2');
    expect(parsed).toMatchObject({ kind: 'value', value: 38, text: '6.2' });
  });

  it('reads whole overs and 9.2 correctly', () => {
    expect(parseOvers('10')).toMatchObject({ kind: 'value', value: 60 });
    expect(parseOvers('9.2')).toMatchObject({ kind: 'value', value: 56 });
    expect(parseOvers('9.0')).toMatchObject({ kind: 'value', value: 54, text: '9.0' });
  });

  it('rejects a balls digit of 6 or more instead of normalising it', () => {
    expect(parseOvers('6.6')).toMatchObject({ kind: 'invalid', raw: '6.6' });
    expect(parseOvers('6.10')).toMatchObject({ kind: 'invalid' });
  });

  it('rejects malformed overs text', () => {
    expect(parseOvers('six')).toMatchObject({ kind: 'invalid' });
    expect(parseOvers('6.')).toMatchObject({ kind: 'invalid' });
    expect(parseOvers('-6')).toMatchObject({ kind: 'invalid' });
  });

  it('keeps blank and dash distinct', () => {
    expect(parseOvers('')).toEqual({ kind: 'blank' });
    expect(parseOvers('   ')).toEqual({ kind: 'blank' });
    expect(parseOvers('-')).toEqual({ kind: 'dash' });
  });

  it('converts balls back to cricket notation for display', () => {
    expect(ballsToOvers(38)).toBe('6.2');
    expect(ballsToOvers(60)).toBe('10');
    expect(ballsToOvers(0)).toBe('0');
    expect(ballsToOvers(7)).toBe('1.1');
  });
});

describe('score parsing', () => {
  it('parses runs and wickets from "60/3"', () => {
    const score = parseScore('60/3');
    expect(score.runs).toMatchObject({ kind: 'value', value: 60 });
    expect(score.wickets).toMatchObject({ kind: 'value', value: 3 });
  });

  it('keeps a valid runs value when the wickets part is malformed', () => {
    const score = parseScore('60/x');
    expect(score.runs).toMatchObject({ kind: 'value', value: 60 });
    expect(score.wickets).toMatchObject({ kind: 'invalid' });
  });

  it('treats a dash in the wickets part as unavailable, not zero', () => {
    const score = parseScore('60/-');
    expect(score.runs).toMatchObject({ kind: 'value', value: 60 });
    expect(score.wickets).toEqual({ kind: 'dash' });
  });

  it('treats an empty wickets part as invalid', () => {
    expect(parseScore('60/').wickets).toMatchObject({ kind: 'invalid' });
  });

  it('marks both parts invalid for text with no separator', () => {
    const score = parseScore('sixty');
    expect(score.runs.kind).toBe('invalid');
    expect(score.wickets.kind).toBe('invalid');
  });

  it('rejects more than ten wickets', () => {
    expect(parseScore('120/11').wickets).toMatchObject({ kind: 'invalid' });
  });

  it('accepts all out as 10 wickets and a zero score', () => {
    expect(parseScore('0/10').wickets).toMatchObject({ kind: 'value', value: 10 });
    expect(parseScore('0/0').runs).toMatchObject({ kind: 'value', value: 0 });
  });

  it('handles blank and dash scores', () => {
    expect(parseScore('').runs).toEqual({ kind: 'blank' });
    expect(parseScore('-').wickets).toEqual({ kind: 'dash' });
  });
});

describe('match result mapping', () => {
  it('maps the spreadsheet Result values to display labels', () => {
    expect(mapMatchResult('WON')).toMatchObject({ kind: 'value', value: 'WIN' });
    expect(mapMatchResult('LOST')).toMatchObject({ kind: 'value', value: 'LOSS' });
    expect(mapMatchResult('TIED')).toMatchObject({ kind: 'value', value: 'TIE' });
    expect(mapMatchResult('NO RESULT')).toMatchObject({ kind: 'value', value: 'NO RESULT' });
  });

  it('is tolerant of case and extra spaces but not of unknown values', () => {
    expect(mapMatchResult(' won ')).toMatchObject({ kind: 'value', value: 'WIN' });
    expect(mapMatchResult('abandoned')).toMatchObject({ kind: 'invalid', raw: 'abandoned' });
  });

  it('does not map a blank result to a win or loss', () => {
    expect(mapMatchResult('')).toEqual({ kind: 'blank' });
  });
});

describe('numeric cells', () => {
  it('keeps zero distinct from blank and dash', () => {
    expect(parseNumber('0', 'integer')).toMatchObject({ kind: 'value', value: 0 });
    expect(parseNumber('', 'decimal')).toEqual({ kind: 'blank' });
    expect(parseNumber('-', 'decimal')).toEqual({ kind: 'dash' });
  });

  it('rejects malformed numbers and never produces NaN', () => {
    expect(parseNumber('12a', 'integer')).toMatchObject({ kind: 'invalid' });
    expect(parseNumber('1.5', 'integer')).toMatchObject({ kind: 'invalid' });
    expect(parseNumber('-3', 'integer')).toMatchObject({ kind: 'invalid' });
  });

  it('displays source text for valid values and "-" otherwise', () => {
    expect(displayValue(parseNumber('10.00', 'decimal'))).toBe('10.00');
    expect(displayValue(parseNumber('', 'decimal'))).toBe('-');
    expect(displayValue(parseNumber('zz', 'decimal'))).toBe('-');
  });
});
