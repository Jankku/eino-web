import { describe, expect, it } from 'vitest';
import { DateTime } from 'luxon';
import { getReadingText } from '../statusUtil';

describe('getReadingText', () => {
  const now = DateTime.local(2026, 12, 31, 9);

  it.each([
    [null, 'Reading'],
    ['2027-01-01T08:00:00', 'Reading'],
    ['2026-12-31T23:00:00', 'Started today'],
    ['2026-12-30T23:00:00', 'Reading for 1 day'],
    ['2026-12-20T12:00:00', 'Reading for 11 days'],
    ['2024-12-31T12:00:00', 'Reading for 2 years'],
  ])('formats start %s as "%s"', (start, expected) => {
    expect(getReadingText(start ? DateTime.fromISO(start) : null, now)).toBe(expected);
  });
});
