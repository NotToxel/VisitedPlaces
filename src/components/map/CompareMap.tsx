import React, { memo, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup, Marker } from 'react-simple-maps';
import type { UserPlacesMap } from '../../store/useStore';
import { countMapStatuses, getCompareScaleColor } from '../../utils/compareMapScale';
import { Search, X, Globe, Hexagon, RotateCcw } from 'lucide-react';
import { geoCentroid } from 'd3-geo';
import { searchComparisonCountries } from '../../utils/compareMapSearch';
import { HexagonMap } from './HexagonMap';
import { hexGridData } from '../../utils/hexGridData';
import { MICROSTATES } from '../../data/mapData';
import { fetchWorldFeatureCollection, getCachedWorldFeatureCollectionSync } from '../../utils/topojsonCache';
import { showMapTooltip, hideMapTooltip } from '../../utils/mapUtils';

interface CompareMapProps {
  places: readonly UserPlacesMap[];
  countries: readonly { id: string; name: string; cca2: string }[];
  onSelectCountry: (code: string) => void;
  selectedCountry: string;
  numericToA3: Record<string, string>;
}


// Static styling configuration to bypass react-simple-maps deep styles comparisons
const GEOGRAPHY_STYLE = {
  default: { outline: 'none' },
  hover: { outline: 'none' },
  pressed: { outline: 'none' }
};

const COMPOSABLE_MAP_STYLE = { width: '100%', height: '100%', outline: 'none' };

interface CompareMapGeographiesProps {
  worldData: string | object;
  counts: Record<string, number>;
  total: number;
  onSelectCountry: (code: string) => void;
  selectedCountry: string;
  numericToA3: Record<string, string>;
}

// Memoized Geographies component to prevent re-rendering paths during tooltip status updates
const CompareMapGeographiesBase: React.FC<CompareMapGeographiesProps> = ({
  worldData,
  counts,
  total,
  onSelectCountry,
  selectedCountry,
  numericToA3
}) => {
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const countryCode = (geo: { id?: string | number; properties?: { ISO_A3?: string } }): string => {
    const rawId = String(geo.properties?.ISO_A3 || geo.id);
    return numericToA3[rawId] || rawId;
  };
  const layer = (code: string): number => code === selectedCountry ? 2 : code === hoveredCountry ? 1 : 0;
  return (
    <Geographies geography={worldData}>
      {({ geographies }) =>
        [...geographies].sort((a, b) => layer(countryCode(a)) - layer(countryCode(b))).map((geo) => {
          const rawId = geo.properties?.ISO_A3 || geo.id;
          const countryId = numericToA3[rawId] || rawId;
          const count = counts[countryId] ?? 0;
          const countryName = geo.properties.name || 'Unknown Region';

          return (
            <Geography
              key={geo.rsmKey}
              geography={geo}
              className="compare-map-country"
              tabIndex={0}
              role="button"
              aria-label={`Compare ${countryName}`}
              aria-description={`${count} of ${total} people have visited`}
              aria-pressed={selectedCountry === countryId}
              onClick={(event) => { if (!event.defaultPrevented) { hideMapTooltip(); onSelectCountry(countryId); } }}
              onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); hideMapTooltip(); onSelectCountry(countryId); } }}
              onMouseEnter={(e) => {
                setHoveredCountry(countryId);
                const label = `${countryName} — Visited: ${count} of ${total} ${total === 1 ? 'person' : 'people'}`;
                showMapTooltip(label, e);
              }}
              onMouseMove={(e) => {
                const label = `${countryName} — Visited: ${count} of ${total} ${total === 1 ? 'person' : 'people'}`;
                showMapTooltip(label, e);
              }}
              onMouseLeave={() => { setHoveredCountry(null); hideMapTooltip(); }}
              fill={getCompareScaleColor(count, total)}
              stroke={selectedCountry === countryId ? 'var(--accent-primary)' : 'var(--map-stroke)'}
              strokeWidth={selectedCountry === countryId ? 1.5 : 0.5}
              vectorEffect="non-scaling-stroke"
              style={GEOGRAPHY_STYLE}
            />
          );
        })
      }
    </Geographies>
  );
};

const CompareMapGeographies = memo(CompareMapGeographiesBase);

const CompareMapBase: React.FC<CompareMapProps> = ({ places, countries, numericToA3, onSelectCountry, selectedCountry }) => {
  const [mapStyle, setMapStyle] = useState<'WORLD' | 'HEX'>('WORLD');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mapFocus, setMapFocus] = useState<{ country: string | null; request: number }>({ country: null, request: 0 });
  const inputRef = useRef<HTMLInputElement>(null);
  const firstResultRef = useRef<HTMLButtonElement>(null);
  const results = useMemo(() => searchComparisonCountries(countries, query), [query, countries]);
  const counts = useMemo(() => countMapStatuses(places, 'VISITED'), [places]);
  const total = places.length;
  const [worldData, setWorldData] = useState<object | string | null>(() => getCachedWorldFeatureCollectionSync());
  const [isLoading, setIsLoading] = useState(() => !getCachedWorldFeatureCollectionSync());
  const focusCenter = useMemo<[number, number] | null>(() => {
    if (!mapFocus.country || !worldData || typeof worldData !== 'object') return null;
    const marker = MICROSTATES.find(item => item.id === mapFocus.country);
    if (marker) return [...marker.coordinates] as [number, number];
    const collection = worldData as { features?: { id?: string | number; properties?: { ISO_A3?: string } }[] };
    const feature = collection.features?.find(item => {
      const id = String(item.properties?.ISO_A3 || item.id);
      return (numericToA3[id] || id) === mapFocus.country;
    });
    if (!feature) return null;
    const center = geoCentroid(feature as Parameters<typeof geoCentroid>[0]);
    return center.every(Number.isFinite) ? center : null;
  }, [worldData, mapFocus.country, numericToA3]);
  const getCountryFill = useCallback((code: string): string => getCompareScaleColor(counts[code] ?? 0, total), [counts, total]);
  const getCountryTooltip = useCallback((code: string): string => `${countries.find(country => country.id === code)?.name ?? hexGridData[code]?.name ?? code} — Visited: ${counts[code] ?? 0} of ${total} people`, [countries, counts, total]);

  function selectSearchResult(country: typeof countries[number]): void {
    setQuery(country.name);
    setSearchOpen(false);
    setMapFocus(previous => ({ country: country.id, request: previous.request + 1 }));
    hideMapTooltip();
    onSelectCountry(country.id);
  }


  useEffect(() => () => hideMapTooltip(), []);

  useEffect(() => {
    let active = true;
    const cached = getCachedWorldFeatureCollectionSync();
    if (cached) {
      return () => { active = false; };
    }

    fetchWorldFeatureCollection()
      .then(fc => {
        if (active) {
          setWorldData(fc);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);


  return (
    <div className={`compare-scale-map${mapStyle === 'HEX' ? ' compare-scale-map--hex' : ''}`}>
      <div className="compare-scale-map__header">
        <form className="compare-map-search" role="search" aria-label="Search comparison countries"
          onSubmit={event => { event.preventDefault(); if (results[0]) selectSearchResult(results[0]); }}
          onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); inputRef.current?.focus(); setSearchOpen(false); } }}
          onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false); }}>
          <div className="compare-map-search__field">
            <Search size={16} aria-hidden="true" />
            <input ref={inputRef} type="search" aria-label="Search comparison countries" placeholder="Search countries…" value={query}
              aria-controls={searchOpen && query.trim() ? 'compare-map-search-results' : undefined}
              onFocus={() => setSearchOpen(true)}
              onChange={event => { setQuery(event.target.value); setSearchOpen(true); }}
              onKeyDown={event => { if (event.key === 'Escape') { setSearchOpen(false); hideMapTooltip(); } else if (event.key === 'ArrowDown' && searchOpen && results.length) { event.preventDefault(); firstResultRef.current?.focus(); } }} />
            {query && <button type="button" aria-label="Clear country search" onClick={() => { setQuery(''); setSearchOpen(false); inputRef.current?.focus(); }}><X size={16} aria-hidden="true" /></button>}
          </div>
          {searchOpen && query.trim() && <ul id="compare-map-search-results" className="compare-map-search__results">
            {results.length ? results.map((country, index) => <li key={country.id}><button ref={index === 0 ? firstResultRef : undefined} type="button" onClick={() => selectSearchResult(country)}>{country.name}<span>{country.id}</span></button></li>) : <li className="compare-map-search__empty" role="status">No countries found.</li>}
          </ul>}
        </form>
        <div className="compare-map-views" role="group" aria-label="Comparison map view">
          <button type="button" aria-pressed={mapStyle === 'WORLD'} onClick={() => { hideMapTooltip(); setSearchOpen(false); setMapStyle('WORLD'); }}><Globe size={16} aria-hidden="true" />World</button>
          <button type="button" aria-pressed={mapStyle === 'HEX'} onClick={() => { hideMapTooltip(); setSearchOpen(false); setMapStyle('HEX'); }}><Hexagon size={16} aria-hidden="true" />Hex</button>
        </div>
        <button type="button" className="compare-map-reset" aria-label="Reset comparison map" onClick={() => { hideMapTooltip(); setMapFocus(previous => ({ country: null, request: previous.request + 1 })); }}><RotateCcw size={15} aria-hidden="true" /><span>Reset map</span></button>
      </div>
      <div className="compare-scale-map__viewport">
        {mapStyle === 'HEX' ? <HexagonMap key={mapFocus.request} highlightedCountry={mapFocus.country} selectedCountry={selectedCountry}
          getCountryFill={getCountryFill} getCountryTooltip={getCountryTooltip} showLabels showResetControl={false} fitPadding={16}
          showVisited showWishlist showAvoid showRevisit
          onCountryClick={code => { hideMapTooltip(); onSelectCountry(code); }}
          onCountryKeySelect={onSelectCountry} /> : <ComposableMap
          projection="geoMercator"
          projectionConfig={{ scale: 147, center: [0, 0] }}
          width={800}
          height={500}
          style={COMPOSABLE_MAP_STYLE}
        >
          <ZoomableGroup
            key={mapFocus.request}
            center={focusCenter ?? [0, 0]}
            zoom={focusCenter ? 3 : 1}
            minZoom={0.3}
            maxZoom={24}
            translateExtent={[[-400, -250], [1200, 750]]}
          >
            {worldData && (
              <CompareMapGeographies
                worldData={worldData}
                counts={counts}
                total={total}
                onSelectCountry={onSelectCountry}
                selectedCountry={selectedCountry}
                numericToA3={numericToA3}
              />
            )}

            {/* Microstate markers — identical placement to StandardMap */}
            {!isLoading && MICROSTATES.map((marker) => {
              const count = counts[marker.id] ?? 0;
              const color = getCompareScaleColor(count, total);
              const label = `${marker.name} — Visited: ${count} of ${total} ${total === 1 ? 'person' : 'people'}`;

              return (
                <CompareMicrostateMarker
                  key={marker.id}
                  marker={marker}
                  label={label}
                  color={color}
                  hasResult={count > 0}
                  onSelect={() => { hideMapTooltip(); onSelectCountry(marker.id); }}
                />
              );
            })}
          </ZoomableGroup>
        </ComposableMap>}
      </div>
      {mapStyle === 'HEX' && mapFocus.country && !hexGridData[mapFocus.country] && <p className="compare-map-notice" role="status">This place has no hex on the map. Its comparison details are still available.</p>}
      {!isLoading && !worldData && mapStyle === 'WORLD' && <p className="compare-map-notice" role="status">The world map could not load. Use Hex view or search to compare countries.</p>}
      <div className="compare-scale-map__legend" aria-label={`Visited: colour intensity shows 0 to ${total} people`}>
        <span>People · Visited</span>
        <div className="compare-scale-map__ramp" aria-hidden="true" />
        <div className="compare-scale-map__labels"><span>0 · Nobody</span><span>{total} · Everyone</span></div>
      </div>
      {isLoading && mapStyle === 'WORLD' && (
        <div className="map-loading-overlay">
          <div className="map-loading-spinner" />
          <span>Loading Map Data...</span>
        </div>
      )}
    </div>
  );
};

interface CompareMicrostateMarkerProps {
  marker: typeof MICROSTATES[number];
  label: string;
  color: string;
  hasResult: boolean;
  onSelect: () => void;
}

const CompareMicrostateMarkerBase: React.FC<CompareMicrostateMarkerProps> = ({
  marker,
  label,
  color,
  hasResult,
  onSelect
}) => {
  return (
    <Marker coordinates={marker.coordinates as [number, number]}>
      <circle
        className="compare-map-marker"
        role="button"
        tabIndex={0}
        aria-label={`Compare ${marker.name}`}
        aria-description={label}
        onClick={event => { if (!event.defaultPrevented) onSelect(); }}
        onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(); } }}
        cx={0}
        cy={0}
        r={hasResult ? 4 : 2.5}
        fill={color}
        stroke="var(--map-stroke)"
        strokeWidth={0.5}
        onMouseEnter={(e) => showMapTooltip(label, e)}
        onMouseMove={(e) => showMapTooltip(label, e)}
        onMouseLeave={hideMapTooltip}
      />
    </Marker>
  );
};

const CompareMicrostateMarker = memo(CompareMicrostateMarkerBase);

export const CompareMap = memo(CompareMapBase);
