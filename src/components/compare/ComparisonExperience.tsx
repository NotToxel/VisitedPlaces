import { useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronRight, X } from 'lucide-react';
import { COUNTRIES, NUMERIC_TO_A3 } from '../../data/countries';
import type { PlaceStatus } from '../../store/useStore';
import type { CompareTraveler } from '../../utils/compareAnalysis';
import { compareDestinations } from '../../utils/compareDestinations';
import type { ComparedDestination } from '../../utils/compareDestinations';
import { hasDrilldownSupport } from '../../utils/topojsonCache';
import { CompareMap } from '../map/CompareMap';
import { ComparisonAdvanced } from './ComparisonAdvanced';

const STATUS_LABELS: Record<PlaceStatus, string> = {
  VISITED: 'Visited', WISHLIST: 'Wants to go', REVISIT: 'Wants to return', AVOID: 'Avoid', NONE: 'Not marked',
};

interface ComparisonExperienceProps {
  travelers: readonly CompareTraveler[];
  countryData: Record<string, { name: string; flag: string }>;
  onCompareRegions: (code: string) => void;
}

export function ComparisonExperience({ travelers, countryData, onCompareRegions }: ComparisonExperienceProps): React.ReactElement {
  const [selectedCountry, setSelectedCountry] = useState('');
  const selectionTrigger = useRef<HTMLElement | SVGElement | null>(null);
  const detailHeading = useRef<HTMLHeadingElement>(null);
  const destinations = useMemo(() => compareDestinations(travelers), [travelers]);
  const places = useMemo(() => travelers.map(person => person.places), [travelers]);
  const searchCountries = useMemo(() => Object.entries(countryData).map(([id, country]) => ({ id, name: country.name, cca2: COUNTRIES.find(item => item.id === id)?.cca2 ?? '' })), [countryData]);
  const sharedVisits = COUNTRIES.filter(country => travelers.every(person => ['VISITED', 'REVISIT'].includes(person.places[country.id]?.status))).length;

  function inspectCountry(code: string): void {
    if (!countryData[code]) return;
    const trigger = document.activeElement;
    if (trigger instanceof HTMLElement || trigger instanceof SVGElement) selectionTrigger.current = trigger;
    setSelectedCountry(code);
    requestAnimationFrame(() => {
      detailHeading.current?.focus({ preventScroll: true });
      detailHeading.current?.closest('section')?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
  }

  function renderDestination(item: ComparedDestination): React.ReactElement {
    return (
      <li key={item.code}>
        <button type="button" className="compare-discovery__destination" onClick={() => inspectCountry(item.code)}>
          <span className="compare-discovery__destination-copy">
            <strong>{item.name}</strong>
            <span>{item.people.filter(person => person.status !== 'NONE').map((person, index) => (
              <span key={index} className={`compare-discovery__person compare-discovery__person--${person.status.toLowerCase()}`}>
                {person.name} · {STATUS_LABELS[person.status]}
              </span>
            ))}</span>
          </span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </li>
    );
  }

  return (
    <div className="compare-discovery">
      <div className="compare-discovery__intro">
        <h2>Your shared travel coverage</h2>
        <p>{sharedVisits === 0 ? 'No countries visited by everyone yet.' : `${sharedVisits} ${sharedVisits === 1 ? 'country' : 'countries'} visited by everyone.`} Revisit counts as a past visit.</p>
      </div>
      <div className={`compare-discovery__explorer${selectedCountry ? ' compare-discovery__explorer--selected' : ''}`}>
        <div className="compare-map-card">
          <CompareMap countries={searchCountries} places={places} numericToA3={NUMERIC_TO_A3} onSelectCountry={inspectCountry} selectedCountry={selectedCountry} />
        </div>
        {selectedCountry && <section className="compare-discovery__detail" aria-labelledby="compare-country-heading">
          <div className="compare-discovery__detail-header">
            <h3 id="compare-country-heading" ref={detailHeading} tabIndex={-1}>{countryData[selectedCountry]?.name}</h3>
            <button type="button" className="compare-discovery__close" aria-label="Close country details" onClick={() => { setSelectedCountry(''); requestAnimationFrame(() => selectionTrigger.current?.focus({ preventScroll: true })); }}><X size={18} aria-hidden="true" /></button>
          </div>
          <ul className="compare-discovery__statuses">
            {travelers.map((person, index) => {
              const status = person.places[selectedCountry]?.status ?? 'NONE';
              return <li key={index}><span>{person.name}</span><span className={`compare-discovery__person compare-discovery__person--${status.toLowerCase()}`}>{STATUS_LABELS[status]}</span></li>;
            })}
          </ul>
          {hasDrilldownSupport(selectedCountry) && <button className="compare-discovery__regions" type="button" onClick={() => onCompareRegions(selectedCountry)}>Compare regions <ArrowRight size={15} aria-hidden="true" /></button>}
        </section>}
      </div>
      <ComparisonAdvanced travelers={travelers} countryData={countryData} onSelectCountry={inspectCountry} />
      <div className="compare-discovery__lists">
        <section aria-labelledby="compare-trip-heading">
          <h2 id="compare-trip-heading">Ideas for a trip together</h2>
          <p>Places at least two of you want to visit or return to.</p>
          {destinations.trips.length ? <ul>{destinations.trips.map(renderDestination)}</ul> : <p className="compare-discovery__empty">No shared wishes yet. Mark places as Wishlist or Revisit, then compare again with updated share codes.</p>}
        </section>
        <section aria-labelledby="compare-share-heading">
          <h2 id="compare-share-heading">Places to share</h2>
          <p>Someone has been. Someone else wants to go.</p>
          {destinations.share.length ? <ul>{destinations.share.map(renderDestination)}</ul> : <p className="compare-discovery__empty">No matches yet between one person’s visits and another’s wishlist.</p>}
        </section>
      </div>
      <p className="compare-discovery__note">Places anyone marked Avoid are left out of both lists. Unmarked places don’t imply interest. Friends’ maps reflect their imported share codes.</p>
    </div>
  );
}
