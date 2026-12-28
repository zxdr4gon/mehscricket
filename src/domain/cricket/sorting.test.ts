import { describe, expect, it } from 'vitest';
import { compareSortValues, type SortValue } from './sorting';

function sortedBy(values: SortValue[], direction: 'asc' | 'desc'): SortValue[] {
  return [...values].sort((a, b) => compareSortValues(a, b, direction));
}

describe('compareSortValues', () => {
  it('sorts numbers ascending and descending', () => {
    expect(sortedBy([3, 1, 2], 'asc')).toEqual([1, 2, 3]);
    expect(sortedBy([3, 1, 2], 'desc')).toEqual([3, 2, 1]);
  });

  it('keeps missing values last in ascending order', () => {
    expect(sortedBy([null, 2, null, 1], 'asc')).toEqual([1, 2, null, null]);
  });

  it('keeps missing values last in descending order too', () => {
    expect(sortedBy([null, 2, null, 1], 'desc')).toEqual([2, 1, null, null]);
  });

  it('sorts text alphabetically, case-insensitively, in both directions', () => {
    expect(sortedBy(['zain', 'Anas', 'Sameer'], 'asc')).toEqual(['Anas', 'Sameer', 'zain']);
    expect(sortedBy(['zain', 'Anas', 'Sameer'], 'desc')).toEqual(['zain', 'Sameer', 'Anas']);
  });

  it('keeps a real zero above missing values in both directions', () => {
    expect(sortedBy([null, 0, 5], 'asc')).toEqual([0, 5, null]);
    expect(sortedBy([null, 0, 5], 'desc')).toEqual([5, 0, null]);
  });

  it('returns 0 for two missing values', () => {
    expect(compareSortValues(null, null, 'asc')).toBe(0);
    expect(compareSortValues(null, null, 'desc')).toBe(0);
  });
});
