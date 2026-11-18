import React from 'react';
import RouteMap from './aviation/RouteMap';

export default function RouteMiniMap({ originAirport, destAirport, className = '' }) {
    return (
        <RouteMap
            originIata={originAirport?.iata_code}
            destinationIata={destAirport?.iata_code}
            originAirport={originAirport}
            destAirport={destAirport}
            className={className}
        />
    );
}
