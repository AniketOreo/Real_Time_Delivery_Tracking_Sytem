import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleMap, MarkerF, useJsApiLoader } from '@react-google-maps/api';
import api from '../../api/axios';
import Icon from '../../components/Icon';
import { MapPlaceholder } from '../../components/MapView';
import { paperMapStyle, MAP_COLORS, markerIcon } from '../../utils/mapStyles';

const MAP_HEIGHT = 520;
const defaultCenter = { lat: 28.6139, lng: 77.2090 }; // New Delhi

function StopFields({ kind, form, setForm, onBlur, active, onActivate }) {
  const isPickup = kind === 'pickup';
  const prefix = isPickup ? 'pickup' : 'dropoff';
  const hasCoords = form[`${prefix}Lat`] !== '' && form[`${prefix}Lng`] !== '';
  return (
    <div
      className="panel"
      style={{ borderColor: active ? 'var(--accent)' : undefined, boxShadow: active ? '0 0 0 3px var(--ring)' : undefined }}
      onFocusCapture={onActivate}
    >
      <div className="panel-head" style={{ padding: '12px 16px' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: isPickup ? MAP_COLORS.pickup : MAP_COLORS.dropoff }} />
          {isPickup ? 'Pickup' : 'Drop-off'}
        </h3>
        {hasCoords
          ? <span className="badge delivered">Pinned</span>
          : <span className="badge neutral plain">Not pinned</span>}
      </div>
      <div className="panel-body" style={{ padding: 16 }}>
        <div className="field">
          <label htmlFor={`${prefix}Address`}>Address</label>
          <input id={`${prefix}Address`} required value={form[`${prefix}Address`]}
            onChange={(e) => setForm({ ...form, [`${prefix}Address`]: e.target.value })}
            onBlur={() => onBlur(kind)}
            placeholder="Street, area, city"
          />
        </div>
        <div className="grid-2">
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor={`${prefix}Lat`}>Latitude</label>
            <input id={`${prefix}Lat`} type="number" step="any" required value={form[`${prefix}Lat`]}
              onChange={(e) => setForm({ ...form, [`${prefix}Lat`]: e.target.value })} />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor={`${prefix}Lng`}>Longitude</label>
            <input id={`${prefix}Lng`} type="number" step="any" required value={form[`${prefix}Lng`]}
              onChange={(e) => setForm({ ...form, [`${prefix}Lng`]: e.target.value })} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PlaceOrder() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    pickupAddress: '', dropoffAddress: '',
    pickupLat: '', pickupLng: '', dropoffLat: '', dropoffLng: '', notes: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activePin, setActivePin] = useState('pickup'); // 'pickup' | 'dropoff'

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  });

  const handleAddressBlur = (type) => {
    if (!window.google) return;
    const geocoder = new window.google.maps.Geocoder();
    const address = type === 'pickup' ? form.pickupAddress : form.dropoffAddress;
    if (!address) return;

    geocoder.geocode({ address }, (results, status) => {
      if (status === 'OK' && results[0]) {
        const lat = results[0].geometry.location.lat();
        const lng = results[0].geometry.location.lng();
        if (type === 'pickup') {
          setForm(prev => ({ ...prev, pickupLat: lat.toFixed(6), pickupLng: lng.toFixed(6) }));
        } else {
          setForm(prev => ({ ...prev, dropoffLat: lat.toFixed(6), dropoffLng: lng.toFixed(6) }));
        }
      }
    });
  };

  const handleMapClick = useCallback((e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    if (activePin === 'pickup') {
      setForm(prev => ({ ...prev, pickupLat: lat.toFixed(6), pickupLng: lng.toFixed(6) }));
      setActivePin('dropoff');
    } else {
      setForm(prev => ({ ...prev, dropoffLat: lat.toFixed(6), dropoffLng: lng.toFixed(6) }));
    }
  }, [activePin]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/orders', {
        pickupAddress: form.pickupAddress,
        dropoffAddress: form.dropoffAddress,
        pickupLocation: { lat: parseFloat(form.pickupLat), lng: parseFloat(form.pickupLng) },
        dropoffLocation: { lat: parseFloat(form.dropoffLat), lng: parseFloat(form.dropoffLng) },
        notes: form.notes
      });
      navigate(`/customer/track/${res.data.order._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place the order.');
    } finally {
      setSubmitting(false);
    }
  }

  const pLat = parseFloat(form.pickupLat);
  const pLng = parseFloat(form.pickupLng);
  const dLat = parseFloat(form.dropoffLat);
  const dLng = parseFloat(form.dropoffLng);
  const hasPickup = !isNaN(pLat) && !isNaN(pLng);
  const hasDropoff = !isNaN(dLat) && !isNaN(dLng);
  const currentCenter = hasPickup ? { lat: pLat, lng: pLng } : defaultCenter;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">New shipment</div>
          <h1>Place an order</h1>
          <p>Type an address and we'll pin it, or choose a stop and click on the map.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="split">
        {/* Map */}
        <div>
          {!import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? (
            <MapPlaceholder height={MAP_HEIGHT}>
              Add <code>VITE_GOOGLE_MAPS_API_KEY</code> to <code>client/.env</code> to enable the map picker.
            </MapPlaceholder>
          ) : !isLoaded ? (
            <div className="map-frame skeleton" style={{ height: MAP_HEIGHT }} />
          ) : (
            <div className="map-frame" style={{ cursor: 'crosshair' }}>
              <div className="map-overlay">
                <div className="segmented" style={{ background: 'transparent', padding: 0 }}>
                  <button type="button" aria-pressed={activePin === 'pickup'} onClick={() => setActivePin('pickup')}>
                    <Icon name="pin" /> Pickup
                  </button>
                  <button type="button" aria-pressed={activePin === 'dropoff'} onClick={() => setActivePin('dropoff')}>
                    <Icon name="flag" /> Drop-off
                  </button>
                </div>
                <span className="muted">Click map to set</span>
              </div>
              <GoogleMap
                mapContainerStyle={{ width: '100%', height: MAP_HEIGHT }}
                center={currentCenter}
                zoom={11}
                onClick={handleMapClick}
                options={{ styles: paperMapStyle, disableDefaultUI: true, zoomControl: true, clickableIcons: false, draggableCursor: 'crosshair' }}
              >
                {hasPickup && <MarkerF position={{ lat: pLat, lng: pLng }} title="Pickup" icon={markerIcon(MAP_COLORS.pickup)} />}
                {hasDropoff && <MarkerF position={{ lat: dLat, lng: dLng }} title="Drop-off" icon={markerIcon(MAP_COLORS.dropoff)} />}
              </GoogleMap>
            </div>
          )}
        </div>

        {/* Form */}
        <div className="stack">
          <StopFields kind="pickup" form={form} setForm={setForm} onBlur={handleAddressBlur}
            active={activePin === 'pickup'} onActivate={() => setActivePin('pickup')} />
          <StopFields kind="dropoff" form={form} setForm={setForm} onBlur={handleAddressBlur}
            active={activePin === 'dropoff'} onActivate={() => setActivePin('dropoff')} />

          <div className="panel">
            <div className="panel-body" style={{ padding: 16 }}>
              <div className="field">
                <label htmlFor="notes">Notes for the agent <span className="muted">(optional)</span></label>
                <textarea id="notes" rows={2} value={form.notes} placeholder="Gate code, landmark, fragile items…"
                  onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              {error && <div className="error-text" role="alert" style={{ marginBottom: 12 }}>{error}</div>}
              <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
                {submitting ? 'Placing order…' : <>Place order <Icon name="arrowRight" /></>}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
