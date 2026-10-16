import { useMemo } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { CompareTraveler } from '../../utils/compareAnalysis';
import { computeComparisonOverview } from '../../utils/compareOverview';
import { FlagImage } from '../common/FlagImage';

interface ComparisonAdvancedProps {
  travelers: readonly CompareTraveler[];
  countryData: Record<string, { name: string; flag: string }>;
  onSelectCountry: (code: string) => void;
}

export function ComparisonAdvanced({ travelers, countryData, onSelectCountry }: ComparisonAdvancedProps): React.ReactElement {
  const overview = useMemo(() => computeComparisonOverview(travelers, Object.keys(countryData)), [travelers, countryData]);
  const sections = [
    { title: 'Everyone has visited', codes: overview.sharedVisited, tone: 'both' },
    { title: 'Shared wishlist', codes: overview.sharedWishlist, tone: 'wishlist' },
    { title: 'Only you have visited', codes: overview.onlyYouVisited, tone: 'me-only' },
    { title: 'Others have visited, you haven’t', codes: overview.othersVisited, tone: 'they-only' },
    { title: 'Everyone wants to return', codes: overview.sharedRevisit, tone: 'revisit' },
    { title: 'Everyone avoids', codes: overview.sharedAvoid, tone: 'avoid' },
  ];
  const stats = [
    { label: 'Everyone has visited', value: overview.sharedVisited.length, tone: 'visited' },
    { label: 'Shared wishlist', value: overview.sharedWishlist.length, tone: 'wishlist' },
    { label: 'Only you have visited', value: overview.onlyYouVisited.length, tone: 'me-only' },
    { label: 'Travel compatibility', value: `${overview.compatibility}%`, tone: 'compat' },
    { label: 'Everyone wants to return', value: overview.sharedRevisit.length, tone: 'revisit' },
    { label: 'Everyone avoids', value: overview.sharedAvoid.length, tone: 'avoid' },
  ];

  return (
    <details className="compare-advanced">
      <summary>
        <span className="compare-advanced__heading">Comparison details<small>Statistics and country lists</small></span>
        <span className="compare-advanced__toggle"><span className="compare-advanced__show">Show details</span><span className="compare-advanced__hide">Hide details</span><ChevronDown size={18} aria-hidden="true" /></span>
      </summary>
      <div className="compare-advanced__content">
        <h2>Statistics</h2>
        <div className="compare-stats-grid">
          {stats.map(stat => <div key={stat.label} className={`compare-stat-card compare-stat-card--${stat.tone}`}><div className="compare-stat-card__value">{stat.value}</div><div className="compare-stat-card__label">{stat.label}</div></div>)}
        </div>
        <p>Visited includes Revisit. Compatibility is the percentage of marked countries and territories where everyone has exactly the same status; unmarked places count as a mismatch.</p>
        <h2>Country breakdown</h2>
        <div className="compare-advanced__breakdown">
          {sections.map(section => (
            <section key={section.title} className={`compare-pills-section compare-pills-section--${section.tone}`} aria-label={section.title}>
              <div className="compare-pills-section__header"><span className="compare-pills-section__dot" aria-hidden="true" /><h3 className="compare-pills-section__title">{section.title}</h3><span className="compare-pills-section__count">{section.codes.length}</span></div>
              <div className="compare-country-pills">
                {section.codes.length ? [...section.codes].sort((a, b) => countryData[a].name.localeCompare(countryData[b].name)).map(code => (
                  <button key={code} type="button" className="compare-country-pill compare-country-pill--clickable" onClick={() => onSelectCountry(code)}><FlagImage placeId={code} className="compare-country-pill__flag" /><span className="compare-country-pill__name">{countryData[code].name}</span><ChevronRight size={12} aria-hidden="true" /></button>
                )) : <span className="compare-country-pill__empty">No matching countries yet.</span>}
              </div>
            </section>
          ))}
        </div>
      </div>
    </details>
  );
}
