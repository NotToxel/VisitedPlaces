import React, { useMemo, useState } from 'react';
import { Check, ChevronUp, EyeOff } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { COUNTRIES } from '../../data/countries';
import { TickerNumber } from './TickerNumber';
import { STATUS_ICONS, STATUS_LABELS } from '../../config/placeStatuses';

interface MapFilterBarProps {
  showVisited: boolean;
  showFirstMarkHint: boolean;
  showWishlist: boolean;
  showAvoid: boolean;
  showRevisit: boolean;
  setShowVisited: (show: boolean) => void;
  setShowWishlist: (show: boolean) => void;
  setShowAvoid: (show: boolean) => void;
  setShowRevisit: (show: boolean) => void;
  activeCountry?: string | null;
  drilldownHeader?: React.ReactNode;
  subRegions?: { id: string; name: string }[];
}

export const MapFilterBar: React.FC<MapFilterBarProps> = ({
  showVisited, showWishlist, showAvoid, showRevisit, showFirstMarkHint,
  setShowVisited, setShowWishlist, setShowAvoid, setShowRevisit,
  activeCountry = null, drilldownHeader, subRegions = [],
}) => {
  const places = useStore((state) => state.places);
  const [expanded, setExpanded] = useState(false);

  const worldCounts = useMemo(() => {
    const result = { VISITED: 0, WISHLIST: 0, REVISIT: 0, AVOID: 0 };
    COUNTRIES.forEach(({ id }) => {
      const status = places[id]?.status;
      if (status && status in result) result[status as keyof typeof result]++;
    });
    return result;
  }, [places]);

  const regionCounts = useMemo(() => {
    const result = { VISITED: 0, WISHLIST: 0, REVISIT: 0, AVOID: 0 };
    if (!activeCountry) return result;
    subRegions.forEach(({ id }) => {
      const status = places[activeCountry]?.regions?.[id] ?? places[id]?.status;
      if (status && status in result) result[status as keyof typeof result]++;
    });
    return result;
  }, [places, activeCountry, subRegions]);

  const filters = [
    { key: 'VISITED', label: STATUS_LABELS.VISITED, icon: STATUS_ICONS.VISITED, shown: showVisited, toggle: () => setShowVisited(!showVisited) },
    { key: 'WISHLIST', label: STATUS_LABELS.WISHLIST, icon: STATUS_ICONS.WISHLIST, shown: showWishlist, toggle: () => setShowWishlist(!showWishlist) },
    { key: 'REVISIT', label: STATUS_LABELS.REVISIT, icon: STATUS_ICONS.REVISIT, shown: showRevisit, toggle: () => setShowRevisit(!showRevisit) },
    { key: 'AVOID', label: STATUS_LABELS.AVOID, icon: STATUS_ICONS.AVOID, shown: showAvoid, toggle: () => setShowAvoid(!showAvoid) },
  ] as const;

  const counts = activeCountry ? regionCounts : worldCounts;
  const scope = activeCountry ? 'country' : 'world';

  return (
    <aside className={`map-filter-bar${activeCountry ? ' map-filter-bar--drilldown' : ''}${expanded ? ' map-filter-bar--expanded' : ''}`} aria-label="Map status filters">
      {showFirstMarkHint && <p className="map-filter-bar__first-mark">Tap a country or search to mark it.</p>}
      <div className="map-filter-bar__heading">
        {activeCountry ? drilldownHeader : (
          <div className="map-filter-bar__intro">
            <h1>Your world</h1>
            <p>A personal map of where you have been and where to next.</p>
          </div>
        )}
      </div>
      <button
        type="button"
        className="map-filter-bar__toggle"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        aria-controls="map-status-filters"
      >
        <span>Map statuses</span>
        <ChevronUp size={18} aria-hidden="true" />
      </button>

      <div className="map-filter-bar__summary" aria-label="Tracked places summary">
        {filters.map(({ key, label }) => (
          <div className={`map-filter-bar__summary-item map-filter-bar__summary-item--${key.toLowerCase()}`} key={key}>
            <strong><TickerNumber value={counts[key]} /></strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <div className="map-filter-bar__body" id="map-status-filters">
        <p className="map-filter-bar__section-label">Show on map</p>
        {filters.map(({ key, label, icon: Icon, shown, toggle }) => (
          <button
            type="button"
            key={key}
            className={`map-filter-bar__pill map-filter-bar__pill--${key.toLowerCase()}${shown ? ' map-filter-bar__pill--active' : ''}`}
            onClick={toggle}
            aria-pressed={shown}
            title={shown ? `Hide ${label}` : `Show ${label}`}
          >
            <span className="map-filter-bar__pill-icon"><Icon size={16} strokeWidth={1.8} /></span>
            <span className="map-filter-bar__pill-label">{label}</span>
            <TickerNumber value={counts[key]} className="map-filter-bar__pill-count" />
            <span className="map-filter-bar__pill-check" aria-hidden="true">{shown ? <Check size={15} /> : <EyeOff size={15} />}</span>
          </button>
        ))}
        <p className="map-filter-bar__help">{scope === 'country' ? 'Select a region on the map to mark it.' : 'Select a country on the map to mark it or explore its regions.'}</p>
        <span className="map-filter-bar__total">{scope === 'country' ? `${subRegions.length} regions` : `${COUNTRIES.length} countries`}</span>
      </div>
    </aside>
  );
};
