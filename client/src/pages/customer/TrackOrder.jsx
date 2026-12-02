import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/axios';
import { useSocket } from '../../context/SocketContext';
import StatusBadge, { statusLabel } from '../../components/StatusBadge';
import MapView from '../../components/MapView';
import Icon from '../../components/Icon';
import { RouteLine } from '../../components/OrderCard';
import { MAP_COLORS } from '../../utils/mapStyles';

const FLOW = ['ready_to_ship', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'];
const norm = (s) => String(s).replace(/\s+/g, '_');

export default function TrackOrder() {
  const { id } = useParams();
  const socket = useSocket();
  const [order, setOrder] = useState(null);
  const [liveLocation, setLiveLocation] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then((res) => {
        setOrder(res.data.order);
        if (res.data.order.currentLocation?.lat) setLiveLocation(res.data.order.currentLocation);
      })
      .catch((err) => setError(err.response?.data?.message || 'Could not load this order.'));
  }, [id]);

  useEffect(() => {
    if (!socket) return;
    socket.emit('joinOrder', id);

    function onLocation(payload) {
      if (payload.orderId === id) setLiveLocation(payload);
    }
    function onStatus(payload) {
      if (payload.orderId === id) {
        setOrder((prev) => prev && { ...prev, status: payload.status, statusHistory: payload.statusHistory || prev.statusHistory });
      }
    }

    socket.on('order:locationUpdate', onLocation);
    socket.on('order:statusUpdate', onStatus);

    return () => {
      socket.emit('leaveOrder', id);
      socket.off('order:locationUpdate', onLocation);
      socket.off('order:statusUpdate', onStatus);
    };
  }, [socket, id]);

  if (error) {
    return (
      <div className="page">
        <div className="panel empty">
          <div className="empty-icon"><Icon name="alert" /></div>
          <h3>Couldn't load this order</h3>
          <p>{error}</p>
          <Link to="/" className="btn">Go back</Link>
        </div>
      </div>
    );
  }
  if (!order) {
    return (
      <div className="page">
        <div className="skeleton" style={{ height: 30, width: 260, marginBottom: 24 }} />
        <div className="split"><div className="skeleton" style={{ height: 440 }} /><div className="skeleton" style={{ height: 440 }} /></div>
      </div>
    );
  }

  const mapCenter = liveLocation || order.pickupLocation;
  const markers = [
    { id: 'pickup', ...order.pickupLocation, title: 'Pickup' },
    { id: 'dropoff', ...order.dropoffLocation, title: 'Drop-off' }
  ];
  if (liveLocation) markers.push({ id: 'agent', lat: liveLocation.lat, lng: liveLocation.lng, title: 'Agent location' });

  const step = FLOW.indexOf(norm(order.status));
  const history = order.statusHistory.slice().reverse();

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Tracking</div>
          <h1 className="mono" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {order.orderNumber} <StatusBadge status={order.status} />
          </h1>
          {order.estimatedDeliveryDate && (
            <p>
              Estimated delivery{' '}
              <strong style={{ color: 'var(--ink)' }}>
                {new Date(order.estimatedDeliveryDate).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
              </strong>
            </p>
          )}
        </div>
      </div>

      <div className="split">
        <div className="stack">
          <MapView
            center={mapCenter}
            markers={markers}
            height={440}
            overlay={liveLocation ? <span className="live">Live</span> : <span className="muted">Waiting for agent location</span>}
          />
          <div className="legend">
            <span><i style={{ background: MAP_COLORS.pickup }} /> Pickup</span>
            <span><i style={{ background: MAP_COLORS.dropoff }} /> Drop-off</span>
            <span><i style={{ background: MAP_COLORS.agent }} /> Agent</span>
          </div>
        </div>

        <div className="stack">
          {step >= 0 && (
            <div className="panel">
              <div className="panel-body">
                <div className="progress">
                  {FLOW.map((s, i) => <span key={s} className={i <= step ? 'on' : ''} />)}
                </div>
                <div className="progress-labels" style={{ marginTop: 6 }}>
                  <span>Ready</span><span>Picked</span><span>Transit</span><span>Out</span><span>Done</span>
                </div>
              </div>
            </div>
          )}

          {order.otp && norm(order.status) !== 'delivered' && (
            <div className="panel" style={{ background: 'var(--accent-soft)', borderColor: '#F5CDB8' }}>
              <div className="panel-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 500 }}>Delivery code</div>
                  <div className="soft" style={{ fontSize: 13 }}>Share with your agent at handoff</div>
                </div>
                <div className="mono" style={{ fontSize: 26, fontWeight: 500, letterSpacing: '.3em', color: 'var(--accent-strong)' }}>{order.otp}</div>
              </div>
            </div>
          )}

          <div className="panel">
            <div className="panel-head"><h3>Route</h3></div>
            <div className="panel-body">
              <RouteLine from={order.pickupAddress} to={order.dropoffAddress} wrap labels />
            </div>
          </div>

          {order.assignedAgent && (
            <div className="panel">
              <div className="panel-body" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="avatar" style={{ width: 36, height: 36, fontSize: 13 }}>
                  {order.assignedAgent.name?.[0]?.toUpperCase()}
                </span>
                <div style={{ flex: 1 }}>
                  <div className="muted" style={{ fontSize: 12 }}>Your delivery agent</div>
                  <div style={{ fontWeight: 500 }}>{order.assignedAgent.name}</div>
                </div>
                {order.assignedAgent.phone && (
                  <a href={`tel:${order.assignedAgent.phone}`} className="btn btn-sm"><Icon name="phone" /> Call</a>
                )}
              </div>
            </div>
          )}

          <div className="panel">
            <div className="panel-head"><h3>Activity</h3></div>
            <div className="panel-body">
              <ol className="timeline">
                {history.map((h, i) => (
                  <li key={i}>
                    <span className="dot" />
                    <div>
                      <div className="t-title">{statusLabel(h.status)}</div>
                      <div className="t-meta">
                        {new Date(h.timestamp).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </div>
                      {h.note && <div className="t-note">{h.note}</div>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
