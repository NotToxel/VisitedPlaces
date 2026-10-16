import { describe, expect, it } from 'vitest';
import type { PlaceStatus, UserPlacesMap } from '../store/useStore';
import { countMapStatuses, getCompareScaleColor } from './compareMapScale';

const place = (status: PlaceStatus): UserPlacesMap[string] => ({ status, regions: {} });

describe('comparison map scale', () => {
  const travelers: UserPlacesMap[] = [
    { FRA: place('VISITED'), USA: place('REVISIT'), JPN: place('WISHLIST') },
    { FRA: place('REVISIT'), USA: place('WISHLIST'), JPN: place('AVOID') },
    { FRA: place('WISHLIST'), USA: place('AVOID'), JPN: place('AVOID') },
    {},
  ];

  it('counts past visits regardless of a competing wishlist or avoid status', () => {
    expect(countMapStatuses(travelers, 'VISITED')).toEqual({ FRA: 2, USA: 1 });
    expect(countMapStatuses(travelers, 'REVISIT')).toEqual({ FRA: 1, USA: 1 });
  });

  it('counts wishes and avoids independently, including partial agreement', () => {
    expect(countMapStatuses(travelers, 'WISHLIST')).toEqual({ JPN: 1, USA: 1, FRA: 1 });
    expect(countMapStatuses(travelers, 'AVOID')).toEqual({ JPN: 2, USA: 1 });
    expect(countMapStatuses([], 'VISITED')).toEqual({});
  });

  it('uses the full group as the scale denominator, including people without data', () => {
    const counts = countMapStatuses(travelers, 'VISITED');
    expect(getCompareScaleColor(counts.FRA, travelers.length)).toContain('50%');
    expect(getCompareScaleColor(counts.USA, travelers.length)).toContain('25%');
    expect(getCompareScaleColor(0, 0)).toContain('0%');
    expect(getCompareScaleColor(4, 4)).toContain('100%');
  });
});
