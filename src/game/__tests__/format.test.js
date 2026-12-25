import { afterEach, describe, expect, it } from 'vitest';
import { formatAmount, formatCount, formatNumber, formatShare, setScientific } from '../../ui/format.js';

describe('numbers', () => {
  afterEach(() => setScientific(false));

  it('never call a working building\'s share nothing', () => {
    expect([0, 0.0004, 0.05, 71.26, 100].map(formatShare)).toEqual(['0.0%', 'under 0.1%', '0.1%', '71.3%', '100.0%']);
  });

  it('are short everywhere, and never show a thousand of one scale for one of the next', () => {
    expect([0, 0.5, 12, 999, 999.96, 4612, 999950, 1.5e9, 3.3e18, 1e60, 1e63].map(formatNumber))
      .toEqual(['0', '0.5', '12', '999', '1.0K', '4.6K', '1.0M', '1.5B', '3.3Qi', '1.0Nd', '1.0Vg']);
    expect(formatNumber(1e67)).toBe('1.0e+67');
    expect(formatAmount(12.9)).toBe('12');
  });

  it('are written out for the counter, with digits enough to see them move', () => {
    expect(formatCount(12.9)).toEqual(['12', '']);
    expect(formatCount(999999.9)).toEqual(['999,999', '']);
    expect(formatCount(1e6)).toEqual(['1.000', 'million']);
    expect(formatCount(999.99996e6)).toEqual(['1.000', 'billion']);
    expect(formatCount(1.693424e20)).toEqual(['169.342', 'quintillion']);
    setScientific(true);
    expect(formatCount(1.5e9)).toEqual(['1.50e9', '']);
  });
});
