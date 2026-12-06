import { describe, expect, it } from 'vitest';
import { requirePagination } from '../pagination';

describe('requirePagination', () => {
  it('returns responses that include pagination', () => {
    const response = {
      results: [],
      pagination: { page: 1, pageSize: 25, total: 0, totalPages: 0 },
    };
    expect(requirePagination(response)).toBe(response);
  });

  it('throws when pagination is missing', () => {
    const response: { results: never[]; pagination?: undefined } = { results: [] };
    expect(() => requirePagination(response)).toThrow('Missing pagination');
  });
});
