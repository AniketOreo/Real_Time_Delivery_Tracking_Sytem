import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useSocket } from '../../context/SocketContext';
import MapView from '../../components/MapView';
import StatusBadge from '../../components/StatusBadge';
import Icon from '../../components/Icon';

const DEFAULT_CENTER = { lat: 20.5937, lng: 78.9629 }; // India, used until a live location arrives

export default function LiveMonitor() {
  const socket = useSocket();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  function load() {
    api.get('/orders')
      .then((res) =>
        setOrders(res.data.orders.filter((o) => ['in_transit', 'out_for_delivery'].includes(o.status)))
      )
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  useEffect(() => {
    if (!socket) return;
    function onLocation(payload) {
      setOrders((prev) =>
        prev.map((o) => (o._id === payload.orderId ? { ...o, currentLocation: payload } : o))
      );
    }
    function onUpdated() {
      load();
    }
    socket.on('order:locationUpdate', onLocation);
    socket.on('order:updated', onUpdated);
    return () => {
      socket.off('order:locationUpdate', onLocation);
      socket.off('order:updated', onUpdated);
    };
  }, [socket]);

  const markers = orders
    .filter((o) => o.currentLocation?.lat)
    .map((o) => ({ id: o._id, kind: 'agent', lat: o.currentLocation.lat, lng: o.currentLocation.lng, title: o.orderNumber }));

  const center = markers[0] || DEFAULT_CENTER;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Dispatch</div>
          <h1>Live monitor</h1>
          <p>Deliveries currently in transit or out for delivery, updated as agents move.</p>
        </div>
        <span className="live">{markers.length} reporting</span>
      </div>

      <div className="split">
        <MapView center={center} markers={markers} height={520} />

        <div className="panel panel-flush">
          <div className="panel-head">
            <h3>Active deliveries</h3>
            <span className="mono muted" style={{ fontSize: 12 }}>{orders.length}</span>
          </div>
          {loading ? (
            <div className="panel-body stack">{[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 40 }} />)}</div>
          ) : orders.length === 0 ? (
            <div className="empty">
              <div className="empty-icon"><Icon name="radar" /></div>
              <h3>Nothing on the road</h3>
              <p>Orders appear here once an agent marks them in transit.</p>
            </div>
          ) : (
            <div className="order-list">
              {orders.map((o) => (
                <Link key={o._id} to={`/customer/track/${o._id}`} className="order-row" style={{ gridTemplateColumns: '1fr auto' }}>
                  <div style={{ minWidth: 0 }}>
                    <div className="num">{o.orderNumber}</div>
                    <div className="date">
                      {o.currentLocation?.lat
                        ? <span className="mono">{o.currentLocation.lat.toFixed(4)}, {o.currentLocation.lng.toFixed(4)}</span>
                        : 'Awaiting location'}
                      {o.assignedAgent?.name && <> · {o.assignedAgent.name}</>}
                    </div>
                  </div>
                  <StatusBadge status={o.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
