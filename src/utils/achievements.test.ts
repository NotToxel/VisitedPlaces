import { describe, expect, it } from 'vitest';
import { COUNTRIES } from '../data/countries';
import type { UserPlacesMap } from '../store/useStore';
import { getAchievements, getEarnedAchievements, getTravelerLevel } from './achievements';

function exploredCountries(count: number): UserPlacesMap {
  return Object.fromEntries(COUNTRIES.slice(0, count).map(country => [country.id, { status: 'VISITED', regions: {} }]));
}

function ids(places: UserPlacesMap): string[] {
  return getEarnedAchievements(places).map(achievement => achievement.id);
}

describe('traveler levels', () => {
  it.each([0, 5, 15, 30, 60, 100, 125, 150, 175, COUNTRIES.length])('advances at %i explored countries', count => {
    const result = getTravelerLevel(count);
    if (count > 0) expect(result.level).toBe(getTravelerLevel(count - 1).level + 1);
    expect(result.percent).toBe(count === COUNTRIES.length ? 100 : 0);
  });

  it('measures progress within a level and caps the final level', () => {
    expect(getTravelerLevel(10)).toMatchObject({ level: 2, target: 15, percent: 50 });
    expect(getTravelerLevel(COUNTRIES.length + 10)).toMatchObject({ level: 10, target: null, percent: 100 });
    expect(getTravelerLevel(-1)).toMatchObject({ level: 1, percent: 0 });
  });
});

describe('earned achievements', () => {
  it('provides all locked achievements for the optional menu and moves earned ones out', () => {
    const initial = getAchievements({});
    expect(initial.length).toBe(37);
    expect(initial.every(achievement => !achievement.unlocked)).toBe(true);
    const updated = getAchievements(exploredCountries(1));
    expect(updated.length).toBe(initial.length);
    expect(updated.find(achievement => achievement.id === 'first_step')?.unlocked).toBe(true);
    expect(updated.filter(achievement => !achievement.unlocked).map(achievement => achievement.id)).not.toContain('first_step');
    expect(new Set(updated.map(achievement => achievement.id)).size).toBe(updated.length);
  });

  it('returns no locked achievements or details for an empty tracker', () => {
    expect(getEarnedAchievements({})).toEqual([]);
  });

  it('unlocks country milestones at their thresholds and includes revisit countries', () => {
    expect(ids(exploredCountries(4))).not.toContain('getting_going');
    const places = exploredCountries(5);
    places[COUNTRIES[0].id].status = 'REVISIT';
    expect(ids(places)).toEqual(expect.arrayContaining(['first_step', 'getting_going', 'return_ticket']));
    expect(ids(places)).not.toContain('double_digits');
  });

  it('does not count wishlist, avoid, unknown countries or flat regions as visited countries', () => {
    expect(ids({
      USA: { status: 'WISHLIST', regions: {} },
      GBR: { status: 'AVOID', regions: {} },
      XXX: { status: 'VISITED', regions: {} },
      'USA-US-CA': { status: 'VISITED', regions: {} },
    })).toEqual(['closer_look']);
  });

  it('deduplicates regional schemas, normalizes short keys, and respects flat status overrides', () => {
    const places: UserPlacesMap = {
      USA: { status: 'VISITED', regions: {
        'US-CA': 'VISITED', 'USA-US-NY': 'REVISIT', 'USA-US-TX': 'VISITED',
        'USA-US-FL': 'VISITED', 'USA-US-WA': 'VISITED',
      } },
      'USA-US-CA': { status: 'VISITED', regions: {} },
      'USA-US-TX': { status: 'WISHLIST', regions: {} },
    };
    expect(ids(places)).toContain('closer_look');
    expect(ids(places)).not.toContain('regional_expert');
    places['USA-US-TX'].status = 'REVISIT';
    expect(ids(places)).toContain('regional_expert');
  });

  it('requires all six inhabited continents, while allowing Antarctica as an extra', () => {
    const places: UserPlacesMap = {};
    for (const continent of ['Europe', 'Asia', 'Africa', 'North America', 'South America']) {
      const country = COUNTRIES.find(item => item.continent === continent)!;
      places[country.id] = { status: 'VISITED', regions: {} };
    }
    places.ATA = { status: 'VISITED', regions: {} };
    expect(ids(places)).not.toContain('six_continents');
    const oceania = COUNTRIES.find(country => country.continent === 'Oceania')!;
    places[oceania.id] = { status: 'REVISIT', regions: {} };
    expect(ids(places)).toContain('six_continents');
  });

  it('awards continent completion and full tracker coverage from bundled country totals', () => {
    const places = exploredCountries(COUNTRIES.length);
    expect(ids(places)).toContain('atlas_complete');
    expect(ids(places)).toContain('continent_complete_Europe');
    delete places[COUNTRIES[0].id];
    expect(ids(places)).not.toContain('atlas_complete');
  });

  it('awards wishlist and return milestones using countries only', () => {
    const places = exploredCountries(25);
    Object.values(places).forEach(place => { place.status = 'WISHLIST'; });
    expect(ids(places)).toEqual(['wishful_thinker', 'big_dreams']);
    Object.values(places).forEach(place => { place.status = 'REVISIT'; });
    expect(ids(places)).toContain('old_favourites');
    expect(ids(places)).not.toContain('wishful_thinker');
  });
});
