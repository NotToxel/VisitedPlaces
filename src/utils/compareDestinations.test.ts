import { describe, expect, it } from 'vitest';
import type { PlaceStatus, UserPlacesMap } from '../store/useStore';
import { compareDestinations } from './compareDestinations';

const place = (status: PlaceStatus): UserPlacesMap[string] => ({ status, regions: {} });

describe('destination discovery', () => {
  it('includes shared wishes, shared returns, and a wish paired with a return', () => {
    const result = compareDestinations([
      { name: 'You', places: { FRA: place('WISHLIST'), JPN: place('REVISIT'), USA: place('WISHLIST') } },
      { name: 'Alex', places: { FRA: place('WISHLIST'), JPN: place('REVISIT'), USA: place('REVISIT') } },
      { name: 'Sam', places: {} },
    ]);
    expect(result.trips.map(item => item.code)).toEqual(['FRA', 'JPN', 'USA']);
    expect(result.trips[0].people[2]).toEqual({ name: 'Sam', status: 'NONE' });
    expect(result.share.map(item => item.code)).toEqual(['USA']);
  });

  it('excludes a country from both lists if anyone avoids it', () => {
    const result = compareDestinations([
      { name: 'You', places: { FRA: place('WISHLIST') } },
      { name: 'Alex', places: { FRA: place('REVISIT') } },
      { name: 'Sam', places: { FRA: place('AVOID') } },
    ]);
    expect(result).toEqual({ trips: [], share: [] });
  });

  it('matches a first-time wish with past experience, without inventing interest from visits', () => {
    const result = compareDestinations([
      { name: 'You', places: { FRA: place('VISITED'), JPN: place('VISITED'), USA: place('VISITED') } },
      { name: 'Alex', places: { FRA: place('WISHLIST'), JPN: place('VISITED') } },
    ]);
    expect(result.trips).toEqual([]);
    expect(result.share.map(item => item.code)).toEqual(['FRA']);
  });

  it('ignores region-only wishes and unknown country codes', () => {
    const places = { 'USA-CA': place('WISHLIST'), UNKNOWN: place('WISHLIST') };
    expect(compareDestinations([{ name: 'You', places }, { name: 'Alex', places }])).toEqual({ trips: [], share: [] });
  });
});
