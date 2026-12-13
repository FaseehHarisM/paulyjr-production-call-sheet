import { describe, expect, it } from 'vitest';
import { formatShootDate, formatTime12Hour } from './formatters';

describe('formatters', () => {
  it('formats YYYY-MM-DD as a local calendar date without shifting', () => {
    expect(formatShootDate('2026-12-14')).toBe('Monday, December 14, 2026');
    expect(formatShootDate('2026-02-30')).toBe('');
    expect(formatShootDate('')).toBe('');
  });

  it('formats 24-hour HH:MM strings in 12-hour zero-padded format', () => {
    expect(formatTime12Hour('07:00')).toBe('07:00 AM');
    expect(formatTime12Hour('00:05')).toBe('12:05 AM');
    expect(formatTime12Hour('12:00')).toBe('12:00 PM');
    expect(formatTime12Hour('15:45')).toBe('03:45 PM');
    expect(formatTime12Hour('')).toBe('');
  });
});
