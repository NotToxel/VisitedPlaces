import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import rows from '../data/regionSearchIndex.json';
import { getTerritoriesForCountry } from '../data/territoriesRegistry';

describe('directory region lists', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(rows))));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('uses canonical IDs for country, curated, and territory region rows', async () => {
    const { loadCountryRegionList } = await import('./worldRegionIndex');
    expect(await loadCountryRegionList('USA')).toContainEqual({ id: 'USA-US-CA', name: 'California' });
    expect(await loadCountryRegionList('SGP')).toContainEqual({ id: 'SGP-ang-mo-kio', name: 'Ang Mo Kio' });
    const british = await loadCountryRegionList('GBR');
    for (const territory of getTerritoriesForCountry('GBR')) {
      expect(british).toContainEqual({ id: territory.id, name: territory.name });
    }
    expect(new Set(british.map(region => region.id)).size).toBe(british.length);
    expect(british).toEqual([...british].sort((a, b) => a.name.localeCompare(b.name)));
  });

  it('shares pending loads and retries after a failed request', async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockRejectedValueOnce(new Error('Offline'));
    const { loadWorldRegionIndex } = await import('./worldRegionIndex');
    const first = loadWorldRegionIndex();
    expect(loadWorldRegionIndex()).toBe(first);
    await expect(first).rejects.toThrow('Offline');
    await expect(loadWorldRegionIndex()).resolves.toHaveLength(rows.length);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each(['MCO', 'MAC', 'VAT', 'KIR', 'TUV'])('omits the country-wide singleton region for %s', async countryId => {
    const { loadCountryRegionList } = await import('./worldRegionIndex');
    expect(await loadCountryRegionList(countryId)).toEqual([]);
  });

  it('returns no rows for a country without indexed regions', async () => {
    const { loadCountryRegionList } = await import('./worldRegionIndex');
    expect(await loadCountryRegionList('not-a-country')).toEqual([]);
  });
});
