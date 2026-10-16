import { COUNTRIES } from '../data/countries';
import type { PlaceStatus, UserPlacesMap } from '../store/useStore';

export type AchievementKind = 'countries' | 'continents' | 'regions' | 'wishlist' | 'revisit';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  kind: AchievementKind;
  unlocked: boolean;
}

const LEVELS = [
  { minimum: 0, name: 'Novice Explorer' },
  { minimum: 5, name: 'Globetrotter Apprentice' },
  { minimum: 15, name: 'Wanderer' },
  { minimum: 30, name: 'World Citizen' },
  { minimum: 60, name: 'Globe Trotter' },
  { minimum: 100, name: 'Master Voyager' },
  { minimum: 125, name: 'Seasoned Pathfinder' },
  { minimum: 150, name: 'World Wayfarer' },
  { minimum: 175, name: 'Atlas Adventurer' },
  { minimum: COUNTRIES.length, name: 'Atlas Complete' },
];

export function getTravelerLevel(explored: number): {
  level: number; name: string; target: number | null; percent: number;
} {
  const count = Math.max(0, Math.min(explored, COUNTRIES.length));
  const index = LEVELS.filter(level => count >= level.minimum).length - 1;
  const current = LEVELS[index];
  const next = LEVELS[index + 1];
  return {
    level: index + 1,
    name: current.name,
    target: next?.minimum ?? null,
    percent: next ? ((count - current.minimum) / (next.minimum - current.minimum)) * 100 : 100,
  };
}

function isExplored(status: PlaceStatus | undefined): boolean {
  return status === 'VISITED' || status === 'REVISIT';
}

/** Derive the full achievement collection from current places. */
export function getAchievements(places: UserPlacesMap): Achievement[] {
  const achievements: Achievement[] = [];
  const countries = COUNTRIES.filter(country => isExplored(places[country.id]?.status));
  const continents = new Set(countries.map(country => country.continent));
  const mainContinents = [...new Set(COUNTRIES.map(country => country.continent))]
    .filter(continent => continent !== 'Other' && continent !== 'Antarctica');
  const wishlist = COUNTRIES.filter(country => places[country.id]?.status === 'WISHLIST').length;
  const revisit = countries.filter(country => places[country.id]?.status === 'REVISIT').length;
  const regions = new Map<string, PlaceStatus>();
  const regionalCountries = new Set<string>();

  // Flat records take precedence over nested records, matching the store's dual schema.
  for (const country of COUNTRIES) {
    for (const [key, status] of Object.entries(places[country.id]?.regions ?? {})) {
      const fullKey = key.startsWith(`${country.id}-`) ? key : `${country.id}-${key}`;
      regions.set(fullKey, places[fullKey]?.status ?? status);
    }
  }
  const countryIds = new Set(COUNTRIES.map(country => country.id));
  for (const [key, place] of Object.entries(places)) {
    if (key.includes('-') && countryIds.has(key.split('-')[0])) regions.set(key, place.status);
  }
  let exploredRegions = 0;
  for (const [key, status] of regions) {
    if (!isExplored(status)) continue;
    exploredRegions++;
    regionalCountries.add(key.split('-')[0]);
  }

  function award(id: string, title: string, description: string, kind: AchievementKind, unlocked: boolean): void {
    achievements.push({ id, title, description, kind, unlocked });
  }

  const countryMilestones = [
    [1, 'first_step', 'First Steps'], [5, 'getting_going', 'Getting Going'],
    [10, 'double_digits', 'Double Digits'], [15, 'global_citizen', 'Global Citizen'],
    [25, 'quarter_century', 'Quarter Century'], [50, 'world_explorer', 'World Explorer'],
    [75, 'far_and_wide', 'Far and Wide'], [100, 'century_club', 'Century Club'],
    [150, 'atlas_regular', 'Atlas Regular'], [175, 'world_wise', 'World Wise'],
  ] as const;
  for (const [target, id, title] of countryMilestones) {
    award(id, title, target === 1 ? 'Visit your first country.' : `Explore ${target} countries.`, 'countries', countries.length >= target);
  }
  award('atlas_complete', 'Every Place Has a Story', 'Explore every country in the tracker.', 'countries', countries.length === COUNTRIES.length);
  award('continent_hopper', 'Continent Hopper', 'Explore countries in 2 continents.', 'continents', continents.size >= 2);
  award('continent_strider', 'Continent Strider', 'Explore countries in 3 continents.', 'continents', continents.size >= 3);
  award('six_continents', 'Six Continents', 'Explore Africa, Asia, Europe, North America, South America and Oceania.', 'continents', mainContinents.every(continent => continents.has(continent)));
  for (const continent of mainContinents) {
    const total = COUNTRIES.filter(country => country.continent === continent).length;
    const explored = countries.filter(country => country.continent === continent).length;
    award(`continent_sampler_${continent}`, `${continent} Explorer`, `Explore 5 countries in ${continent}.`, 'continents', explored >= 5);
    award(`continent_complete_${continent}`, `${continent} Complete`, `Explore all ${total} countries in ${continent}.`, 'continents', explored === total);
  }
  for (const [target, id, title] of [
    [1, 'closer_look', 'A Closer Look'], [5, 'regional_expert', 'Regional Expert'],
    [25, 'local_knowledge', 'Local Knowledge'], [50, 'regional_voyager', 'Regional Voyager'],
    [100, 'detail_devotee', 'Detail Devotee'], [250, 'deep_explorer', 'Deep Explorer'],
  ] as const) {
    award(id, title, `Explore ${target} ${target === 1 ? 'sub-region' : 'sub-regions'}.`, 'regions', exploredRegions >= target);
  }
  award('beyond_borders', 'Beyond Borders', 'Explore sub-regions in 5 different countries.', 'regions', regionalCountries.size >= 5);
  award('wishful_thinker', 'Wishful Thinker', 'Add 10 countries to your wishlist.', 'wishlist', wishlist >= 10);
  award('big_dreams', 'Big Dreams', 'Add 25 countries to your wishlist.', 'wishlist', wishlist >= 25);
  award('return_ticket', 'Return Ticket', 'Mark your first country to revisit.', 'revisit', revisit >= 1);
  award('old_favourites', 'Old Favourites', 'Mark 5 countries to revisit.', 'revisit', revisit >= 5);
  return achievements;
}

export function getEarnedAchievements(places: UserPlacesMap): Achievement[] {
  return getAchievements(places).filter(achievement => achievement.unlocked);
}
