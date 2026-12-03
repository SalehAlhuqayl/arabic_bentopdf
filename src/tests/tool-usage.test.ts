import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  TOOL_USAGE_KEY,
  getToolUsage,
  recordToolUsage,
  getTopTools,
  clearToolUsage,
} from '@/js/utils/tool-usage';
import { categories, POPULAR_TOOL_IDS } from '@/js/config/tools';

describe('tool usage', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('returns empty usage when nothing is stored', () => {
    expect(getToolUsage()).toEqual({});
  });

  it('increments count and updates lastUsed', () => {
    recordToolUsage('merge-pdf', 100);
    recordToolUsage('merge-pdf', 200);
    expect(getToolUsage()).toEqual({
      'merge-pdf': { count: 2, lastUsed: 200 },
    });
  });

  it('ignores corrupt or invalid stored data', () => {
    localStorage.setItem(TOOL_USAGE_KEY, '{not json');
    expect(getToolUsage()).toEqual({});
    localStorage.setItem(
      TOOL_USAGE_KEY,
      JSON.stringify({ a: { count: 'x' }, b: { count: 1, lastUsed: 5 } })
    );
    expect(getToolUsage()).toEqual({ b: { count: 1, lastUsed: 5 } });
  });

  it('sorts by count, then by lastUsed, and limits to 4', () => {
    const top = getTopTools({
      a: { count: 1, lastUsed: 10 },
      b: { count: 5, lastUsed: 1 },
      c: { count: 3, lastUsed: 1 },
      d: { count: 3, lastUsed: 9 },
      e: { count: 2, lastUsed: 1 },
    });
    expect(top).toEqual(['b', 'd', 'c', 'e']);
  });

  it('clears history', () => {
    recordToolUsage('merge-pdf');
    clearToolUsage();
    expect(getTopTools(getToolUsage())).toEqual([]);
  });

  it('fails silently when localStorage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    expect(() => recordToolUsage('merge-pdf')).not.toThrow();
    expect(getToolUsage()).toEqual({});
    expect(() => clearToolUsage()).not.toThrow();
  });
});

describe('popular tools', () => {
  it('lists exactly the configured tools in order', () => {
    const popular = categories.find((c) => c.name === 'Popular Tools');
    expect(popular?.tools.map((t) => t.id)).toEqual(POPULAR_TOOL_IDS);
    expect(popular?.tools.map((t) => t.name)).toEqual([
      'Images to PDF',
      'PDF to JPG',
      'Merge PDF',
      'Compress PDF',
      'Split PDF',
      'Crop PDF',
      'Word to PDF',
      'PDF to Word',
      'Sign PDF',
      'OCR PDF',
    ]);
  });
});
