import { COUNTRIES } from '../data/countries';
import type { PlaceStatus } from '../store/useStore';
import type { CompareTraveler } from './compareAnalysis';

export interface ComparedDestination {
  code: string;
  name: string;
  people: { name: string; status: PlaceStatus }[];
}

export function compareDestinations(travelers: readonly CompareTraveler[]): {
  trips: ComparedDestination[];
  share: ComparedDestination[];
} {
  const destinations = COUNTRIES.map(country => ({
    code: country.id,
    name: country.name,
    people: travelers.map(person => ({ name: person.name, status: person.places[country.id]?.status ?? 'NONE' })),
  }));
  const interested = (item: ComparedDestination): number => item.people.filter(person => person.status === 'WISHLIST' || person.status === 'REVISIT').length;
  const allowed = destinations.filter(item => !item.people.some(person => person.status === 'AVOID'));
  const sort = (a: ComparedDestination, b: ComparedDestination): number => interested(b) - interested(a) || a.name.localeCompare(b.name);
  return {
    trips: allowed.filter(item => interested(item) >= 2).sort(sort),
    share: allowed.filter(item => item.people.some(person => person.status === 'WISHLIST') && item.people.some(person => person.status === 'VISITED' || person.status === 'REVISIT')).sort(sort),
  };
}
