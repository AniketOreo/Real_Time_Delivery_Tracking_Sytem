// "Paper" map style — muted, warm, low-contrast so routes and markers carry
// the colour. Matches the light UI (see client/DESIGN.md).
export const paperMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#F1EFEA' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#7A7E86' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#F6F5F2' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#D4D0C8' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#4A4F59' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', stylers: [{ visibility: 'on' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#E2E8DA' }] },
  { featureType: 'poi.park', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#FFFFFF' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#E4E1DA' }] },
  { featureType: 'road.arterial', elementType: 'labels.text.fill', stylers: [{ color: '#8A8F98' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#FBE3D6' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#F2C9B4' }] },
  { featureType: 'road.local', elementType: 'labels', stylers: [{ visibility: 'simplified' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#CFDCE3' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#8A9AA4' }] },
];

export const MAP_COLORS = {
  pickup: '#16181D',
  dropoff: '#E8541E',
  agent: '#2457D6',
  route: '#E8541E',
};

// Circle marker icon for @react-google-maps/api <Marker icon={...}>.
export function markerIcon(color, scale = 7) {
  if (typeof window === 'undefined' || !window.google) return undefined;
  return {
    path: window.google.maps.SymbolPath.CIRCLE,
    fillColor: color,
    fillOpacity: 1,
    strokeColor: '#FFFFFF',
    strokeWeight: 3,
    scale,
  };
}
