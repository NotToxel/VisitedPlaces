import React from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { COUNTRIES } from '../data/countries';
import { MapContainer } from '../components/map/MapContainer';

const Home: React.FC = () => {
  const { search } = useLocation();
  const [params] = useSearchParams();
  const country = COUNTRIES.find(({ id }) => id === params.get('country'))?.id;
  const region = country ? params.get('region') ?? undefined : undefined;
  return (
    <div className="h-full w-full">
      <MapContainer key={search} initialCountry={country} initialRegion={region} />
    </div>
  );
};

export default Home;
