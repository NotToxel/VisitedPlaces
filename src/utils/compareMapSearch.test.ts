import { describe, expect, it } from 'vitest';
import { COUNTRIES } from '../data/countries';
import { searchComparisonCountries } from './compareMapSearch';

describe('comparison country search', () => {
  it('prioritizes country codes and nicknames over incidental name matches', () => {
    expect(searchComparisonCountries(COUNTRIES, 'us')[0].id).toBe('USA');
    expect(searchComparisonCountries(COUNTRIES, 'UK')[0].id).toBe('GBR');
    expect(searchComparisonCountries(COUNTRIES, 'holland')[0].id).toBe('NLD');
  });
  it('matches names without accents and can include territories', () => {
    expect(searchComparisonCountries([{ id: 'XXX', cca2: '', name: 'Curaçao' }], 'curacao')[0].id).toBe('XXX');
  });
  it('handles blank searches and missing results without suggesting a country', () => {
    expect(searchComparisonCountries(COUNTRIES, '  ')).toEqual([]);
    expect(searchComparisonCountries(COUNTRIES, 'zzzzzzzzzzzz')).toEqual([]);
    expect(searchComparisonCountries(COUNTRIES, 'a').length).toBeLessThanOrEqual(8);
  });
});
