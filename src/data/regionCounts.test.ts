import { describe, expect, it } from 'vitest';
import counts from './regionCounts.json';
import rows from './regionSearchIndex.json';

describe('bundled Insights region totals', () => {
  it('matches the unique regions available in the directory, including territories', () => {
    const ids = new Map<string, Set<string>>();
    for (const [country, id] of rows) {
      if (!ids.has(country)) ids.set(country, new Set());
      ids.get(country)!.add(id);
    }
    expect(counts).toEqual(Object.fromEntries([...ids].map(([country, regions]) => [country, regions.size])));
  });
});
