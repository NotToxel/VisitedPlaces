import { describe, expect, it } from 'vitest';
import type { PlaceStatus, UserPlacesMap } from '../store/useStore';
import { computeComparisonOverview } from './compareOverview';

const place = (status: PlaceStatus): UserPlacesMap[string] => ({ status, regions: {} });

describe('advanced comparison overview', () => {
  it('counts shared visits including returns, while keeping wishlist, revisit and avoid distinct', () => {
    const result = computeComparisonOverview([
      { name: 'You', places: { FRA: place('VISITED'), JPN: place('REVISIT'), USA: place('WISHLIST'), CAN: place('AVOID') } },
      { name: 'Alex', places: { FRA: place('REVISIT'), JPN: place('REVISIT'), USA: place('WISHLIST'), CAN: place('AVOID') } },
    ], ['FRA', 'JPN', 'USA', 'CAN', 'DEU']);
    expect(result.sharedVisited).toEqual(['FRA', 'JPN']);
    expect(result.sharedRevisit).toEqual(['JPN']);
    expect(result.sharedWishlist).toEqual(['USA']);
    expect(result.sharedAvoid).toEqual(['CAN']);
    expect(result.compatibility).toBe(75);
  });

  it('compares your visits with all other travelers and treats missing statuses as mismatches', () => {
    const result = computeComparisonOverview([
      { name: 'You', places: { FRA: place('REVISIT'), JPN: place('WISHLIST') } },
      { name: 'Alex', places: { JPN: place('REVISIT') } },
      { name: 'Sam', places: {} },
    ], ['FRA', 'JPN']);
    expect(result.onlyYouVisited).toEqual(['FRA']);
    expect(result.othersVisited).toEqual(['JPN']);
    expect(result.sharedVisited).toEqual([]);
    expect(result.compatibility).toBe(0);
  });

  it('only counts supplied country and territory codes and handles empty comparisons', () => {
    const places = { FRA: place('VISITED'), 'FRA-region': place('VISITED') };
    expect(computeComparisonOverview([{ name: 'You', places }, { name: 'Alex', places }], ['FRA']).sharedVisited).toEqual(['FRA']);
    expect(computeComparisonOverview([], []).compatibility).toBe(0);
    expect(computeComparisonOverview([{ name: 'You', places: {} }, { name: 'Alex', places: {} }], ['FRA']).compatibility).toBe(0);
  });
});
