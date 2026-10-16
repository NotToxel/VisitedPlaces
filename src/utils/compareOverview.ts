import type { CompareTraveler } from './compareAnalysis';

export interface ComparisonOverview {
  sharedVisited: string[];
  sharedWishlist: string[];
  sharedRevisit: string[];
  sharedAvoid: string[];
  onlyYouVisited: string[];
  othersVisited: string[];
  compatibility: number;
}

export function computeComparisonOverview(travelers: readonly CompareTraveler[], countryCodes: readonly string[]): ComparisonOverview {
  const result: ComparisonOverview = { sharedVisited: [], sharedWishlist: [], sharedRevisit: [], sharedAvoid: [], onlyYouVisited: [], othersVisited: [], compatibility: 0 };
  if (travelers.length < 2) return result;
  let marked = 0;
  let matching = 0;
  for (const code of countryCodes) {
    const statuses = travelers.map(person => person.places[code]?.status ?? 'NONE');
    const visited = statuses.map(status => status === 'VISITED' || status === 'REVISIT');
    if (visited.every(Boolean)) result.sharedVisited.push(code);
    if (statuses.every(status => status === 'WISHLIST')) result.sharedWishlist.push(code);
    if (statuses.every(status => status === 'REVISIT')) result.sharedRevisit.push(code);
    if (statuses.every(status => status === 'AVOID')) result.sharedAvoid.push(code);
    if (visited[0] && !visited.slice(1).some(Boolean)) result.onlyYouVisited.push(code);
    if (!visited[0] && visited.slice(1).some(Boolean)) result.othersVisited.push(code);
    if (statuses.some(status => status !== 'NONE')) {
      marked++;
      if (statuses.every(status => status === statuses[0])) matching++;
    }
  }
  result.compatibility = marked ? Math.round(matching / marked * 100) : 0;
  return result;
}
