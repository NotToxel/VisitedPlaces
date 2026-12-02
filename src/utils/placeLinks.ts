export function placeLink(route: '/' | '/list', country: string, region?: string): string {
  const params = new URLSearchParams({ country });
  if (region) params.set('region', region);
  return `${route}?${params}`;
}
