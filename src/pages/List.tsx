import React, { useState, useEffect, useMemo, useDeferredValue, useCallback, useSyncExternalStore } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { MARKED_STATUSES, STATUS_ICONS, STATUS_LABELS } from '../config/placeStatuses';
import { COUNTRIES } from '../data/countries';
import type { Country } from '../data/countries';
import { useStore } from '../store/useStore';
import type { PlaceStatus } from '../store/useStore';
import { 
  Search, 
  ChevronDown, 
  ChevronRight, 
  X, 
  Home,
  SlidersHorizontal
} from 'lucide-react';
import type { TopoRegion } from '../utils/topojsonCache';
import { ListDetailPanel } from '../components/list/ListDetailPanel';
import { DirectorySearchMatches } from '../components/list/DirectorySearchMatches';
import type { DirectoryPlaceMatch } from '../components/list/DirectorySearchMatches';
import { preloadPlaceFlags } from '../utils/flagUtils';
import { searchMapPlaces } from '../utils/placeSearch';
import { getPlaceBucketKey, loadWorldPlaceBucket } from '../utils/worldPlaceIndex';
import type { WorldPlace } from '../utils/worldPlaceIndex';
import { loadCountryRegionList, loadWorldRegionIndex } from '../utils/worldRegionIndex';
import type { WorldRegion } from '../utils/worldRegionIndex';

const CONTINENTS: { name: string; shortName: string }[] = [
  { name: 'Africa', shortName: 'Africa' },
  { name: 'Asia', shortName: 'Asia' },
  { name: 'Europe', shortName: 'Europe' },
  { name: 'North America', shortName: 'N. America' },
  { name: 'Oceania', shortName: 'Oceania' },
  { name: 'South America', shortName: 'S. America' },
];

// Sort mode types
type SortMode = 'A-Z' | 'Z-A' | 'STATUS';

// Status filter type
type StatusFilter = 'ALL' | 'VISITED' | 'WISHLIST' | 'REVISIT' | 'AVOID' | 'UNSELECTED' | 'LIVED';

// Status priority for "Status First" sorting
const STATUS_PRIORITY: Record<string, number> = {
  VISITED: 0,
  WISHLIST: 1,
  REVISIT: 2,
  AVOID: 3,
  NONE: 4,
};

const desktopQuery = window.matchMedia('(min-width: 1024px)');
const subscribeDesktop = (onChange: () => void): (() => void) => {
  desktopQuery.addEventListener('change', onChange);
  return () => desktopQuery.removeEventListener('change', onChange);
};
const getDesktopSnapshot = (): boolean => desktopQuery.matches;

const List: React.FC = () => {
  const { search } = useLocation();
  return <PlacesDirectory key={search} />;
};

function PlacesDirectory(): React.ReactElement {
  const [params] = useSearchParams();
  const initialCountry = COUNTRIES.find(({ id }) => id === params.get('country'))?.id ?? null;
  const initialContinent = CONTINENTS.find(({ name }) => name === params.get('continent'));
  const { places, setCountryStatus, setRegionStatus, setRegionStatuses, livedTrackingEnabled } = useStore();
  const isDesktop = useSyncExternalStore(subscribeDesktop, getDesktopSnapshot);
  
  // Search & Filters State
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [loadedBucket, setLoadedBucket] = useState<{ key: string; places: WorldPlace[]; error: boolean } | null>(null);
  const [worldRegions, setWorldRegions] = useState<WorldRegion[]>([]);
  const bucketKey = getPlaceBucketKey(deferredSearch);
  const [filterMode, setFilterMode] = useState<StatusFilter>('ALL');
  const [sortMode, setSortMode] = useState<SortMode>('A-Z');
  const [continentFilter, setContinentFilter] = useState(() => new Set(initialContinent ? [initialContinent.name] : []));
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  // Sub-region loading & selection
  const [selectedCountryId, setSelectedCountryId] = useState(initialCountry);
  const [focusedRegion, setFocusedRegion] = useState(initialCountry ? params.get('region') : null);
  const [bulkFeedback, setBulkFeedback] = useState<{ countryId: string; message: string; undo?: () => boolean } | null>(null);
  const [subRegionSearch, setSubRegionSearch] = useState('');
  const [subRegionFilter, setSubRegionFilter] = useState<'ALL' | 'VISITED' | 'WISHLIST' | 'REVISIT' | 'AVOID' | 'UNSELECTED'>('ALL');
  const [subRegionsByCountry, setSubRegionsByCountry] = useState<Record<string, TopoRegion[]>>({});
  const [regionErrors, setRegionErrors] = useState<Record<string, boolean>>({});
  const selectedRegions = selectedCountryId ? subRegionsByCountry[selectedCountryId] : undefined;
  const selectedRegionError = Boolean(selectedCountryId && regionErrors[selectedCountryId]);
  const loadingSubRegions: Record<string, boolean> = selectedCountryId
    ? { [selectedCountryId]: !selectedRegions && !selectedRegionError } : {};
  const retrySubRegions = (id: string): void => {
    setRegionErrors(current => ({ ...current, [id]: false }));
  };

  const selectCountry = useCallback((id: string | null) => {
    setSelectedCountryId(id);
    setFocusedRegion(null);
    setSubRegionSearch('');
    setSubRegionFilter('ALL');
  }, []);

  // Reuse map search indexes without fetching global subdivision geometry.
  useEffect(() => {
    if (!bucketKey) return;
    let active = true;
    loadWorldPlaceBucket(bucketKey)
      .then((places) => { if (active) setLoadedBucket({ key: bucketKey, places, error: false }); })
      .catch(() => { if (active) setLoadedBucket({ key: bucketKey, places: [], error: true }); });
    loadWorldRegionIndex().then((regions) => {
      if (active) setWorldRegions(regions);
    }).catch(() => {});
    return () => { active = false; };
  }, [bucketKey]);

  const searchMatches = useMemo(() => {
    const matches = new Map<string, DirectoryPlaceMatch[]>();
    for (const result of searchMapPlaces(deferredSearch, null, [],
      loadedBucket?.key === bucketKey ? loadedBucket.places : [], worldRegions, Infinity)) {
      const countryId = result.kind === 'country' ? result.id : result.countryId;
      const countryMatches = matches.get(countryId) ?? [];
      if (result.kind !== 'country' && !countryMatches.some(match => match.id === result.id)) {
        countryMatches.push(result);
      }
      matches.set(countryId, countryMatches);
    }
    return matches;
  }, [deferredSearch, bucketKey, loadedBucket, worldRegions]);
  const placeIndexLoading = Boolean(bucketKey && loadedBucket?.key !== bucketKey);
  const placeIndexError = Boolean(bucketKey && loadedBucket?.key === bucketKey && loadedBucket.error);

  // Commit the selected country and loading state before starting the lazy data import.
  useEffect(() => {
    if (!selectedCountryId || selectedRegions || selectedRegionError) return;
    let active = true;
    const timer = window.setTimeout(() => {
      loadCountryRegionList(selectedCountryId).then((regions) => {
        if (active) setSubRegionsByCountry(current => ({ ...current, [selectedCountryId]: regions }));
      }).catch(() => {
        if (active) setRegionErrors(current => ({ ...current, [selectedCountryId]: true }));
      });
    }, 0);
    return () => { active = false; window.clearTimeout(timer); };
  }, [selectedCountryId, selectedRegions, selectedRegionError]);

  useEffect(() => {
    if (!selectedCountryId) return;
    const regions = subRegionsByCountry[selectedCountryId];
    if (!regions) return;
    return preloadPlaceFlags(regions.map((region) => region.id));
  }, [selectedCountryId, subRegionsByCountry]);

  // Handle direct country status click
  const handleStatusChange = (id: string, newStatus: PlaceStatus) => {
    if (selectedCountryId && selectedRegions?.some((region) => region.id === id)) {
      const currentStatus = places[selectedCountryId]?.regions?.[id] ?? places[id]?.status;
      setRegionStatus(selectedCountryId, id, currentStatus === newStatus ? 'NONE' : newStatus);
    } else {
      const currentStatus = places[id]?.status;
      setCountryStatus(id, currentStatus === newStatus ? 'NONE' : newStatus);
    }
  };

  function applyRegionalStatus(countryId: string, status: 'VISITED' | 'NONE'): void {
    const regions = subRegionsByCountry[countryId];
    if (!regions?.length) return;
    const undo = setRegionStatuses(countryId, regions.map(({ id }) => id), status);
    setBulkFeedback({
      countryId,
      message: status === 'VISITED' ? `Marked all ${regions.length} regions visited.` : `Cleared the status of all ${regions.length} regions.`,
      undo,
    });
  }

  function undoRegionalStatus(): void {
    if (!bulkFeedback?.undo) return;
    const restored = bulkFeedback.undo();
    setBulkFeedback({
      countryId: bulkFeedback.countryId,
      message: restored ? 'Regional changes undone.' : 'This country changed after the bulk edit. Undo is no longer available.',
    });
  }

  // Find country details
  const selectedCountry = useMemo(() => {
    return COUNTRIES.find(c => c.id === selectedCountryId) || null;
  }, [selectedCountryId]);

  // Compute status counts for sub-regions of selected country
  const subRegionCounts = useMemo(() => {
    const counts = { ALL: 0, VISITED: 0, WISHLIST: 0, REVISIT: 0, AVOID: 0, UNSELECTED: 0 };
    if (!selectedCountry) return counts;
    const list = subRegionsByCountry[selectedCountry.id] || [];
    counts.ALL = list.length;
    list.forEach((r) => {
      let status = places[selectedCountry.id]?.regions?.[r.id];
      if (status === undefined) status = places[r.id]?.status || 'NONE';

      if (status === 'VISITED') counts.VISITED++;
      else if (status === 'WISHLIST') counts.WISHLIST++;
      else if (status === 'REVISIT') counts.REVISIT++;
      else if (status === 'AVOID') counts.AVOID++;
      else counts.UNSELECTED++;
    });
    return counts;
  }, [selectedCountry, subRegionsByCountry, places]);

  // Toggle continent filter
  const toggleContinent = (continent: string) => {
    setContinentFilter(prev => {
      const next = new Set(prev);
      if (next.has(continent)) {
        next.delete(continent);
      } else {
        next.add(continent);
      }
      return next;
    });
  };

  // Overall Statistics
  const stats = useMemo(() => {
    const total = COUNTRIES.length;
    const visited = COUNTRIES.filter(c => places[c.id]?.status === 'VISITED').length;
    const wishlist = COUNTRIES.filter(c => places[c.id]?.status === 'WISHLIST').length;
    const revisit = COUNTRIES.filter(c => places[c.id]?.status === 'REVISIT').length;
    const avoid = COUNTRIES.filter(c => places[c.id]?.status === 'AVOID').length;
    const lived = COUNTRIES.filter(c => places[c.id]?.lived).length;
    const unselected = total - visited - wishlist - revisit - avoid;
    const visitedAndRevisitCount = visited + revisit;
    const rate = total > 0 ? Math.round((visitedAndRevisitCount / total) * 1000) / 10 : 0;
    
    // Continent breakdown
    const continents: Record<string, { total: number; visited: number }> = {};
    COUNTRIES.forEach(c => {
      if (!continents[c.continent]) {
        continents[c.continent] = { total: 0, visited: 0 };
      }
      continents[c.continent].total++;
      if (places[c.id]?.status === 'VISITED' || places[c.id]?.status === 'REVISIT') {
        continents[c.continent].visited++;
      }
    });

    return { total, visited, wishlist, revisit, avoid, lived, unselected, rate, continents };
  }, [places]);

  // Status display config
  const statusConfig = useMemo(() => {
    const base: { status: StatusFilter; label: string; dot: boolean }[] = [
      { status: 'ALL', label: 'All', dot: false },
      { status: 'VISITED', label: 'Visited', dot: true },
      { status: 'WISHLIST', label: 'Wishlist', dot: true },
      { status: 'REVISIT', label: 'Revisit', dot: true },
      { status: 'AVOID', label: 'Avoid', dot: true },
      { status: 'UNSELECTED', label: STATUS_LABELS.NONE, dot: false },
    ];
    if (livedTrackingEnabled) {
      base.push({ status: 'LIVED', label: 'Lived', dot: true });
    }
    return base;
  }, [livedTrackingEnabled]);

  // Status counts for filter pills
  const statusCounts = useMemo<Record<StatusFilter, number>>(() => ({
    ALL: COUNTRIES.length,
    VISITED: stats.visited,
    WISHLIST: stats.wishlist,
    REVISIT: stats.revisit,
    AVOID: stats.avoid,
    UNSELECTED: stats.unselected,
    LIVED: stats.lived,
  }), [stats]);

  // Filter countries list
  const filteredCountries = useMemo(() => {
    return COUNTRIES.filter(c => {
      const status = places[c.id]?.status || 'NONE';
      const isLived = Boolean(places[c.id]?.lived);
      const searchVal = deferredSearch.trim();
      const matchesSearch = !searchVal || searchMatches.has(c.id);

      const matchesFilter = 
        filterMode === 'ALL' ? true :
        filterMode === 'UNSELECTED' ? status === 'NONE' :
        filterMode === 'LIVED' ? isLived :
        status === filterMode;

      const matchesContinent = continentFilter.size === 0 || continentFilter.has(c.continent);
        
      return matchesSearch && matchesFilter && matchesContinent;
    });
  }, [places, deferredSearch, filterMode, searchMatches, continentFilter]);

  // Sort countries
  const sortedCountries = useMemo(() => {
    const sorted = [...filteredCountries];
    if (sortMode === 'A-Z') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortMode === 'Z-A') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    } else {
      // Status first: group by status priority, then A-Z within
      sorted.sort((a, b) => {
        const statusA = places[a.id]?.status || 'NONE';
        const statusB = places[b.id]?.status || 'NONE';
        const priorityDiff = STATUS_PRIORITY[statusA] - STATUS_PRIORITY[statusB];
        if (priorityDiff !== 0) return priorityDiff;
        return a.name.localeCompare(b.name);
      });
    }
    return sorted;
  }, [filteredCountries, sortMode, places]);

  // Group countries by continent or status
  const groupedPlaces = useMemo(() => {
    const groups: Record<string, Country[]> = {};

    if (sortMode === 'STATUS') {
      // Group by status
      sortedCountries.forEach(country => {
        const status = places[country.id]?.status || 'NONE';
        const groupLabel = STATUS_LABELS[status];
        if (!groups[groupLabel]) groups[groupLabel] = [];
        groups[groupLabel].push(country);
      });
      // Return in status priority order
      const orderedGroups: Record<string, Country[]> = {};
      for (const statusLabel of Object.values(STATUS_LABELS)) {
        if (groups[statusLabel]) {
          orderedGroups[statusLabel] = groups[statusLabel];
        }
      }
      return orderedGroups;
    } else {
      // Group by continent
      sortedCountries.forEach(country => {
        if (!groups[country.continent]) groups[country.continent] = [];
        groups[country.continent].push(country);
      });
      // Sort continents alphabetically
      return Object.keys(groups).sort().reduce((acc, key) => {
        acc[key] = groups[key];
        return acc;
      }, {} as Record<string, Country[]>);
    }
  }, [sortedCountries, sortMode, places]);

  // Toggle group section
  const toggleGroup = (group: string) => {
    setCollapsedGroups(prev => ({
      ...prev,
      [group]: !prev[group]
    }));
  };

  // Render detail panel (shared between desktop sidebar and mobile bottom sheet)
  const renderDetailPanel = () => (
    <ListDetailPanel
      selectedCountry={selectedCountry}
      stats={stats}
      places={places}
      subRegionsByCountry={subRegionsByCountry}
      loadingSubRegions={loadingSubRegions}
      regionErrors={regionErrors}
      retrySubRegions={retrySubRegions}
      subRegionSearch={subRegionSearch}
      setSubRegionSearch={setSubRegionSearch}
      subRegionFilter={subRegionFilter}
      setSubRegionFilter={setSubRegionFilter}
      subRegionCounts={subRegionCounts}
      selectCountry={selectCountry}
      handleStatusChange={handleStatusChange}
      focusedRegion={focusedRegion}
      bulkFeedback={bulkFeedback?.countryId === selectedCountryId ? bulkFeedback : null}
      onUndoBulk={undoRegionalStatus}
      onBulkStatus={applyRegionalStatus}
    />
  );

  const activeFilterLabels = [
    ...Array.from(continentFilter).sort(),
    ...(filterMode === 'ALL' ? [] : [statusConfig.find(({ status }) => status === filterMode)?.label ?? filterMode]),
    ...(search.trim() ? [`“${search.trim()}”`] : []),
  ];
  const hasActiveFilters = activeFilterLabels.length > 0;
  const activeFilterCount = continentFilter.size + Number(filterMode !== 'ALL');

  return (
    <div className="survey-page survey-list p-4 md:p-6 h-full flex flex-col gap-4 overflow-hidden bg-transparent select-none max-w-6xl mx-auto w-full">
      {/* Toolbar Header */}
      <div className="survey-list__toolbar shrink-0">
        <div className="survey-list__heading">
          <div>
            <h1>Places</h1>
            <p>Find a country and mark where you have been or want to go.</p>
          </div>
        </div>
        
        <div className="survey-list__controls">
          <div className="survey-list__search">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input 
              type="text" 
              className="input input-bordered input-sm !pl-8 w-full text-xs survey-list__search-input"
              placeholder="Search places…"
              aria-label="Search countries, regions or cities"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button 
                onClick={() => setSearch('')}
                className="survey-list__search-clear"
                aria-label="Clear search"
              >
                <X size={12} />
              </button>
            )}
          </div>
          <button type="button" className="survey-list__filter-toggle" aria-expanded={filtersOpen}
            aria-controls="directory-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
            <SlidersHorizontal size={16} aria-hidden="true" />
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </button>
        </div>

        <div id="directory-filters" className={`survey-list__filters${filtersOpen ? ' survey-list__filters--open' : ''}`}>
        <div className="survey-list__filter-group" role="group" aria-label="Filter by continent">
        <span className="survey-list__filter-label">Continent</span>
        <div className="list-continent-chips">
          <button
            className={`list-continent-chip ${continentFilter.size === 0 ? 'list-continent-chip--active' : ''}`}
            onClick={() => setContinentFilter(new Set())}
            aria-pressed={continentFilter.size === 0}
          >
            <span>All</span>
          </button>
          {CONTINENTS.map(c => (
            <button
              key={c.name}
              className={`list-continent-chip ${continentFilter.has(c.name) ? 'list-continent-chip--active' : ''}`}
              onClick={() => toggleContinent(c.name)}
              aria-pressed={continentFilter.has(c.name)}
            >
              <span>{c.shortName}</span>
            </button>
          ))}
        </div>
        </div>

        <div className="survey-list__filter-group" role="group" aria-label="Filter by status">
        <span className="survey-list__filter-label">Status</span>
        <div className="list-status-pills">
          {statusConfig.map(({ status, label, dot }) => (
            <button
              key={status}
              className={`list-status-pill list-status-pill--${status.toLowerCase()}${filterMode === status ? ' list-status-pill--active' : ''}`}
              onClick={() => setFilterMode(status)}
              aria-pressed={filterMode === status}
            >
              {dot && <span className="list-status-pill__dot" />}
              <span>{label}</span>
              <span className="list-status-pill__count">{statusCounts[status]}</span>
            </button>
          ))}
        </div>
        </div>
        </div>

        {bucketKey && (
          <p className="survey-list__search-note" role="status">
            {placeIndexLoading ? 'Searching regions and cities…' : placeIndexError
              ? 'City search is unavailable. Country and bundled region results are still shown.'
              : 'Matching regions, cities and places are grouped by country.'}
          </p>
        )}

        {/* Result count and ordering share one toolbar above the directory. */}
        <div className="survey-list__results-toolbar">
        <div className={`survey-list__filter-summary${hasActiveFilters ? ' survey-list__filter-summary--active' : ''}`} aria-live="polite">
          <span className="survey-list__filter-count">{`Showing ${filteredCountries.length} of ${COUNTRIES.length} countries`}</span>
          {hasActiveFilters && (
            <>
              <span className="survey-list__filter-description">Filtered by <strong>{activeFilterLabels.join(' · ')}</strong></span>
              <button type="button" className="survey-list__clear-filters" onClick={() => { setContinentFilter(new Set()); setFilterMode('ALL'); setSearch(''); }}>
                Clear filters <X size={13} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
          <label className="survey-list__sort">
            <span className="survey-list__filter-label">Sort by</span>
            <select value={sortMode} onChange={(event) => setSortMode(event.target.value as SortMode)}>
              <option value="A-Z">Country name: A–Z</option>
              <option value="Z-A">Country name: Z–A</option>
              <option value="STATUS">Status, then country name</option>
            </select>
          </label>
        </div>
      </div>

      {/* Main Content Area: Split View */}
      <div className="survey-list__main flex-1 flex flex-row gap-6 overflow-hidden h-full">
        
        {/* Left Side: Directory Scrollable List */}
        <div className="survey-list__directory flex-1 overflow-y-auto pr-1 flex flex-col gap-4 h-full">
          {Object.keys(groupedPlaces).length === 0 ? (
            <div className="text-center py-12 text-sm text-base-content/40 select-none border border-dashed border-base-300/45 rounded-2xl bg-base-200/5">
              No countries found matching your criteria.
            </div>
          ) : (
            Object.entries(groupedPlaces).map(([group, countriesInGroup]) => {
              const isCollapsed = collapsedGroups[group];
              
              return (
                <div key={group} className="flex flex-col shrink-0">
                  <h3 
                    onClick={() => toggleGroup(group)}
                    className="flex items-center gap-1.5 font-bold text-xs text-base-content/80 border-b border-base-300/35 pb-1.5 mt-2 mb-2 cursor-pointer uppercase tracking-wider select-none hover:text-primary transition-colors"
                  >
                    {isCollapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
                    <span>{group}</span>
                    <span className="text-[10px] opacity-40 font-semibold font-mono">({countriesInGroup.length})</span>
                  </h3>
                  
                  {!isCollapsed && (
                    <div className="survey-list__country-grid grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 mt-1">
                      {countriesInGroup.map(country => {
                        const status = places[country.id]?.status || 'NONE';
                        const isSelected = selectedCountryId === country.id;
                        const BadgeIcon = status === 'NONE' ? null : STATUS_ICONS[status];
                        const matchedPlaces = searchMatches.get(country.id) ?? [];
                        const isLived = livedTrackingEnabled && Boolean(places[country.id]?.lived);

                        return (
                          <div 
                            key={country.id} 
                            onClick={() => selectCountry(country.id)}
                            className={`list-country-card list-country-card--${status.toLowerCase()}${isSelected ? ' list-country-card--selected' : ''}${matchedPlaces.length ? ' list-country-card--has-matches' : ''}`}
                          >
                            {/* Main row: Flag + Name + Status badge */}
                            <div className="list-country-card__main">
                              {country.flag && (
                                <img src={country.flag} alt="" loading="lazy" decoding="async" className="flag-image--shape list-country-card__flag" />
                              )}
                              <div className="list-country-card__info">
                                <button
                                  type="button"
                                  className="list-country-card__name survey-list__country-details"
                                  title={country.name}
                                  aria-label={`View ${country.name} details`}
                                  aria-expanded={isSelected}
                                  onClick={(event) => { event.stopPropagation(); selectCountry(country.id); }}
                                >
                                  {country.name}
                                </button>
                                <span className="list-country-card__meta">{country.id} • {country.continent}</span>

                              </div>
                              <div className="flex items-center gap-1.5">
                                {isLived && (
                                  <div className="list-country-card__lived-badge" title="You have lived here">
                                    <Home size={10} />
                                    <span>Lived</span>
                                  </div>
                                )}
                                {BadgeIcon && (
                                  <div className="list-country-card__status-badge">
                                    <BadgeIcon size={9} aria-hidden="true" />
                                    <span>{STATUS_LABELS[status]}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Direct country status actions */}
                            <div className="list-country-card__actions" onClick={e => e.stopPropagation()}>
                              <div className="flex gap-1 shrink-0">
                                {MARKED_STATUSES.map((action) => {
                                  const Icon = STATUS_ICONS[action];
                                  const active = status === action;
                                  const label = STATUS_LABELS[action];
                                  return <button key={action} type="button"
                                    onClick={() => handleStatusChange(country.id, action)}
                                    title={active ? `Clear ${label}` : `Mark as ${label}`}
                                    aria-pressed={active} aria-label={`${country.name}: ${label}`}
                                    className={`list-country-card__action-btn list-country-card__action-btn--${action.toLowerCase()}${active ? ' list-country-card__action-btn--active' : ''}`}>
                                    <Icon size={14} aria-hidden="true" />
                                  </button>;
                                })}
                              </div>
                            </div>
                            {matchedPlaces.length > 0 && (
                              <DirectorySearchMatches key={`${country.id}:${deferredSearch}`} matches={matchedPlaces} countryName={country.name} />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Right Side: Desktop Sidebar Details Card */}
        <div className="survey-list__sidebar hidden lg:flex lg:w-96 shrink-0 h-full overflow-hidden flex-col">
          <div className="glass-panel border border-base-300/50 p-4 rounded-2xl h-full flex flex-col overflow-hidden bg-base-200/10">
            {isDesktop && renderDetailPanel()}
          </div>
        </div>

      </div>

      {/* Mobile Details Drawer overlay modal */}
      {selectedCountry && !isDesktop && (
        <div 
          className="fixed inset-0 lg:hidden bg-black/60 backdrop-blur-sm z-50 transition-opacity flex items-end justify-center animate-fadeIn"
          onClick={() => selectCountry(null)}
        >
          <div 
            className="w-full max-h-[80vh] glass-panel bg-base-100 rounded-t-3xl border-t border-base-300 p-5 overflow-hidden flex flex-col gap-4 shadow-2xl animate-slideUp"
            onClick={e => e.stopPropagation()}
          >
            {/* Handle Bar Indicator */}
            <div className="w-12 h-1 bg-base-300/60 rounded-full mx-auto shrink-0 mb-1" />
            
            <div className="flex-1 overflow-y-auto pr-1">
              {renderDetailPanel()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default List;
