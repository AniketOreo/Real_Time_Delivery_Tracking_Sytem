import { useState, useEffect, useRef } from 'react';
import { GoogleMap, MarkerF, DirectionsRenderer, useJsApiLoader } from '@react-google-maps/api';
import { paperMapStyle, MAP_COLORS, markerIcon } from '../utils/mapStyles';
import Icon from './Icon';

const KIND_COLOR = { pickup: MAP_COLORS.pickup, dropoff: MAP_COLORS.dropoff, agent: MAP_COLORS.agent };

export function MapPlaceholder({ height = 380, children }) {
  return (
    <div className="map-frame">
      <div className="map-empty" style={{ height }}>
        <div>
          <Icon name="map" size={22} />
          <div style={{ marginTop: 8 }}>{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function MapView({ center, markers = [], height = 380, overlay }) {
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  });

  const [directions, setDirections] = useState(null);
  const mapRef = useRef(null);

  // Fit the viewport to all markers whenever the set of markers changes
  // (not on every live position update, which would make the map jumpy).
  const markerKey = markers.map((m) => m.id).join('|');
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !window.google || markers.length < 2) return;
    const bounds = new window.google.maps.LatLngBounds();
    markers.forEach((m) => bounds.extend({ lat: m.lat, lng: m.lng }));
    map.fitBounds(bounds, 64);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markerKey, isLoaded]);

  useEffect(() => {
    if (!isLoaded || !window.google) return;

    const agent = markers.find(m => m.id === 'agent');
    const dropoff = markers.find(m => m.id === 'dropoff');

    if (agent && dropoff) {
      // Straight-line distance in metres (Haversine)
      const R = 6371e3;
      const φ1 = agent.lat * Math.PI / 180;
      const φ2 = dropoff.lat * Math.PI / 180;
      const Δφ = (dropoff.lat - agent.lat) * Math.PI / 180;
      const Δλ = (dropoff.lng - agent.lng) * Math.PI / 180;
      const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
      const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

      // Only draw the driving route within 5 km — typical city range
      if (distance <= 5000) {
        const directionsService = new window.google.maps.DirectionsService();
        directionsService.route(
          {
            origin: new window.google.maps.LatLng(agent.lat, agent.lng),
            destination: new window.google.maps.LatLng(dropoff.lat, dropoff.lng),
            travelMode: window.google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (status === window.google.maps.DirectionsStatus.OK) setDirections(result);
          }
        );
      } else {
        setDirections(null);
      }
    } else {
      setDirections(null);
    }
  }, [isLoaded, markers]);

  if (!import.meta.env.VITE_GOOGLE_MAPS_API_KEY) {
    return (
      <MapPlaceholder height={height}>
        Add <code>VITE_GOOGLE_MAPS_API_KEY</code> to <code>client/.env</code> to enable the live map.
      </MapPlaceholder>
    );
  }

  if (!isLoaded) return <div className="map-frame skeleton" style={{ height }} />;

  return (
    <div className="map-frame">
      {overlay && <div className="map-overlay">{overlay}</div>}
      <GoogleMap
        mapContainerStyle={{ width: '100%', height }}
        center={markers.length < 2 ? center : undefined}
        zoom={12}
        onLoad={(map) => {
          mapRef.current = map;
          if (markers.length >= 2) {
            const bounds = new window.google.maps.LatLngBounds();
            markers.forEach((m) => bounds.extend({ lat: m.lat, lng: m.lng }));
            map.fitBounds(bounds, 64);
          }
        }}
        options={{ styles: paperMapStyle, disableDefaultUI: true, zoomControl: true, clickableIcons: false }}
      >
        {markers.map((m) => (
          <MarkerF
            key={m.id}
            position={{ lat: m.lat, lng: m.lng }}
            title={m.title}
            icon={markerIcon(KIND_COLOR[m.kind || m.id] || MAP_COLORS.agent, m.id === 'agent' || m.kind === 'agent' ? 8 : 7)}
          />
        ))}
        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{
              suppressMarkers: true,
              polylineOptions: { strokeColor: MAP_COLORS.route, strokeWeight: 4, strokeOpacity: 0.9 }
            }}
          />
        )}
      </GoogleMap>
    </div>
  );
}
