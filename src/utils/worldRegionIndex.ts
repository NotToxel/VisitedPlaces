export interface WorldRegion {
  countryId: string;
  id: string;
  name: string;
}

let indexPromise: Promise<WorldRegion[]> | null = null;

/** Load only the bundled name/ID list; failed requests can be retried. */
export function loadWorldRegionIndex(): Promise<WorldRegion[]> {
  if (!indexPromise) {
    indexPromise = (async () => {
      const response = await fetch(new URL('../data/regionSearchIndex.json', import.meta.url).href);
      if (!response.ok) throw new Error('Region list is unavailable');
      const rows: unknown = await response.json();
      if (!Array.isArray(rows)) throw new Error('Invalid region list');
      return rows.map((row: unknown): WorldRegion => {
        if (!Array.isArray(row) || row.length !== 3 || !row.every(value => typeof value === 'string')) {
          throw new Error('Invalid region list entry');
        }
        return { countryId: row[0] as string, id: row[1] as string, name: row[2] as string };
      });
    })().catch((error: unknown) => {
      indexPromise = null;
      throw error;
    });
  }
  return indexPromise;
}

/** Directory rows need names and canonical IDs, not the much larger map geometry. */
export async function loadCountryRegionList(countryId: string): Promise<{ id: string; name: string }[]> {
  const index = await loadWorldRegionIndex();
  const regions = new Map<string, { id: string; name: string }>();
  for (const region of index) {
    if (region.countryId === countryId) regions.set(region.id, { id: region.id, name: region.name });
  }
  // A lone subdivision is the country outline, so it adds no tracking granularity.
  // Leave stored statuses untouched; only omit the redundant directory control.
  return regions.size > 1 ? [...regions.values()].sort((a, b) => a.name.localeCompare(b.name)) : [];
}
