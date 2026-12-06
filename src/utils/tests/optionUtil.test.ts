import { describe, expect, it } from 'vitest';
import { findOption, parseOption } from '../optionUtil';

const options = ['ascending', 'descending'] as const;

describe('findOption', () => {
  it('returns the matching option or undefined', () => {
    expect(findOption('ascending', options)).toBe('ascending');
    expect(findOption('all', options)).toBeUndefined();
  });
});

describe('parseOption', () => {
  it('returns the value when it is one of the options', () => {
    expect(parseOption('descending', options, 'ascending')).toBe('descending');
  });

  it.each([null, undefined, '', 'sideways'])('returns the fallback for %j', (value) => {
    expect(parseOption(value, options, 'ascending')).toBe('ascending');
  });
});
