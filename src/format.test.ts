import { describe, expect, it } from 'vitest';
import { formatCurrency } from './utils/format';

describe('formatCurrency', () => {
  it('formats INR amounts cleanly with Indian grouping', () => {
    expect(formatCurrency(50000, 'INR')).toContain('50,000');
    expect(formatCurrency(1250.5, 'INR')).toContain('1,250.5');
  });

  it('handles nullish and invalid values safely', () => {
    expect(formatCurrency(null, 'INR')).toBe('₹0');
    expect(formatCurrency('not-a-number', 'INR')).toBe('₹0');
  });
});
