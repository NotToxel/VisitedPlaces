import { useId, useState } from 'react';
import { ChevronDown, ChevronUp, Layers, MapPin } from 'lucide-react';
import type { SearchResult } from '../../utils/placeSearch';

export type DirectoryPlaceMatch = Exclude<SearchResult, { kind: 'country' }>;

interface DirectorySearchMatchesProps {
  matches: DirectoryPlaceMatch[];
  countryName: string;
}

export function DirectorySearchMatches({ matches, countryName }: DirectorySearchMatchesProps) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const visibleMatches = expanded ? matches : matches.slice(0, 3);

  return (
    <div className="directory-matches" onClick={event => event.stopPropagation()}>
      <ul id={listId} className="directory-matches__list" aria-label={`Matching places in ${countryName}`}>
        {visibleMatches.map(match => {
          const isRegion = match.kind === 'region';
          const context = match.kind === 'locality' ? match.areaName : match.kind === 'place' ? match.regionName : '';
          const label = isRegion ? 'Region' : match.kind === 'locality' ? 'City/town' : 'Place';
          return (
            <li key={match.id} className="directory-matches__item">
              {isRegion ? <Layers size={14} aria-hidden="true" /> : <MapPin size={14} aria-hidden="true" />}
              <span className="directory-matches__text">
                <span className="directory-matches__name">{match.name}</span>
                {context && context !== match.name && <span className="directory-matches__context">{context}</span>}
              </span>
              <span className="directory-matches__type">{label}</span>
            </li>
          );
        })}
      </ul>
      {matches.length > 3 && (
        <button type="button" className="directory-matches__expand" aria-expanded={expanded} aria-controls={listId}
          onClick={() => setExpanded(current => !current)}>
          {expanded ? 'Show fewer matches' : `Show ${matches.length - 3} more ${matches.length === 4 ? 'match' : 'matches'}`}
          {expanded ? <ChevronUp size={13} aria-hidden="true" /> : <ChevronDown size={13} aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
