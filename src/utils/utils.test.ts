import { describe, expect, it } from 'vitest';
import { formatAmount, formatDate, formatShare } from './format';
import { changeQuery, DEFAULT_QUERY, readQuery, writeQuery } from './orderQuery';
import { pageWindow } from './pagination';
import { statusTone } from './status';

describe('order query', () => {
  it('goes back to page 1 when a filter changes, but not on a page change', () => {
    const query = { ...DEFAULT_QUERY, page: 7, site: 'B20' };
    expect(changeQuery(query, { status: 'Invoiced' })).toMatchObject({ page: 1, site: 'B20' });
    expect(changeQuery(query, { page: 8 })).toMatchObject({ page: 8, site: 'B20' });
  });

  it('survives a trip through the page address', () => {
    const query = { ...DEFAULT_QUERY, page: 3, q: 'A & B', status: 'Open order' };
    expect(readQuery(new URLSearchParams(writeQuery(query).toString()))).toEqual(query);
    expect(writeQuery(DEFAULT_QUERY).toString()).toBe('');
  });

  it('ignores invalid values', () => {
    const params = new URLSearchParams('page=-2&pageSize=5000&sort=Password&order=up');
    expect(readQuery(params)).toEqual(DEFAULT_QUERY);
  });
});

describe('pageWindow', () => {
  it('shows gaps only where pages are skipped', () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(3, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageWindow(24, 48)).toEqual([1, null, 23, 24, 25, null, 48]);
  });
});

describe('formatting', () => {
  it('formats amounts, dates and shares', () => {
    expect(formatAmount(998244.3)).toBe('998,244.30');
    expect(formatDate('2026-09-30T03:07:00.000Z')).toBe('30 Sept 2026');
    expect(formatDate('not a date')).toBe('—');
    expect(formatShare(420, 1200)).toBe('35%');
    expect(formatShare(0, 0)).toBe('0%');
  });

  it('gives unknown statuses a neutral colour', () => {
    expect(statusTone('Open order')).toBe('open');
    expect(statusTone('On hold')).toBe('neutral');
  });
});
