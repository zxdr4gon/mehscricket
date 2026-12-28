import { describe, expect, it, vi, afterEach } from 'vitest';
import { parseSeason, parseTheme } from './preferences';
import { readStorage, writeStorage } from './storage';

describe('preference parsing', () => {
  it('uses dark theme unless light is explicitly saved', () => {
    expect(parseTheme(null)).toBe('dark');
    expect(parseTheme('light')).toBe('light');
    expect(parseTheme('neon')).toBe('dark');
  });

  it('falls back to the default season for unknown or removed seasons', () => {
    expect(parseSeason(null)).toBe('2026-27');
    expect(parseSeason('2025-26')).toBe('2025-26');
    expect(parseSeason('1999-00')).toBe('2026-27');
  });
});

describe('safe storage access', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns null and does not throw when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(readStorage('anything')).toBeNull();
  });

  it('does not throw when writing to blocked storage', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => writeStorage('anything', 'value')).not.toThrow();
  });

  it('round-trips values when storage works', () => {
    writeStorage('cricket-test', 'value');
    expect(readStorage('cricket-test')).toBe('value');
  });
});
