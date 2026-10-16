import { fuzzyMatch, matchCountry, normalizeString } from './searchUtils';

export interface ComparisonSearchCountry { id: string; name: string; cca2: string }

export function searchComparisonCountries(countries: readonly ComparisonSearchCountry[], query: string): ComparisonSearchCountry[] {
  const normalized = normalizeString(query).trim();
  if (!normalized) return [];
  function rank(country: ComparisonSearchCountry): number {
    const name = normalizeString(country.name);
    if ([country.id.toLowerCase(), country.cca2.toLowerCase(), name].includes(normalized)) return 0;
    // A nickname match should come before incidental name substrings (UK vs Ukraine).
    if (!fuzzyMatch(country.name, normalized)) return 1;
    if (name.startsWith(normalized)) return 2;
    return name.includes(normalized) ? 3 : 4;
  }
  return countries.filter(country => matchCountry(country.name, country.id, country.cca2, normalized))
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))
    .slice(0, 8);
}
