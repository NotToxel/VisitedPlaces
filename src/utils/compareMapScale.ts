import type { PlaceStatus, UserPlacesMap } from '../store/useStore';

export type CompareMapMetric = Exclude<PlaceStatus, 'NONE'>;

export function countMapStatuses(places: readonly UserPlacesMap[], metric: CompareMapMetric): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const person of places) {
    for (const [code, place] of Object.entries(person)) {
      // Revisit records a previous visit as well as an intention to return.
      if (place.status === metric || (metric === 'VISITED' && place.status === 'REVISIT')) {
        counts[code] = (counts[code] ?? 0) + 1;
      }
    }
  }
  return counts;
}

export function getCompareScaleColor(count: number, total: number): string {
  const percent = total > 0 ? Math.min(100, Math.max(0, count / total * 100)) : 0;
  return `color-mix(in srgb, var(--compare-scale-color) ${percent}%, var(--map-fill-unselected))`;
}
