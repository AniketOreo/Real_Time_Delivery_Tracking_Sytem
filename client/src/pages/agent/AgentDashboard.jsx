import { useEffect, useRef, useState } from 'react';
import api from '../../api/axios';
import { useSocket } from '../../context/SocketContext';
import StatusBadge, { statusLabel } from '../../components/StatusBadge';
import Icon from '../../components/Icon';
import { RouteLine, fmtDate } from '../../components/OrderCard';

// Values must match the server's status machine (note: "picked up" has a space there).
const AGENT_STATUSES = [
  'ready_to_ship',
  'picked up',
  'in_transit',
  'out_for_delivery',
  'delivered',
  'failed_attempt'
];

const REASONS = ['Customer Unavailable', 'Address Incomplete', 'Refused by Customer', 'Other'];

export default function AgentDashboard() {
  const socket = useSocket();
  const [activeOrders, setActiveOrders] = useState([]);
  const [historyOrders, setHistoryOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active'); // 'active' | 'history'
  const [sharingId, setSharingId] = useState(null);
  const watchIdRef = useRef(null);

  // Modal state for Delivered / Failed
  const [showModal, setShowModal] = useState(null); // { type: 'delivered'|'failed', order: {} }
  const [otpInput, setOtpInput] = useState('');
  const [failureReason, setFailureReason] = useState('Customer Unavailable');
  const [modalError, setModalError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [statusError, setStatusError] = useState('');

  function loadOrders() {
    Promise.all([
      api.get('/orders/agent/mine').then((res) => setActiveOrders(res.data.orders)),
      api.get('/orders/agent/history').then((res) => setHistoryOrders(res.data.orders)),
    ]).finally(() => setLoading(false));
  }

  useEffect(() => {
    loadOrders();
    return () => stopSharing();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!showModal) return;
    const onKey = (e) => { if (e.key === 'Escape') setShowModal(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showModal]);

  async function updateStatus(order, newStatus) {
    setStatusError('');
    if (newStatus === 'delivered') {
      setShowModal({ type: 'delivered', order });
      setOtpInput('');
      setModalError('');
      return;
    }
    if (newStatus === 'failed_attempt') {
      setShowModal({ type: 'failed', order });
      setFailureReason('Customer Unavailable');
      setModalError('');
      return;
    }

    try {
      await api.patch(`/orders/${order._id}/status`, { status: newStatus });
      loadOrders();
    } catch (err) {
      setStatusError(`${order.orderNumber}: ${err.response?.data?.message || 'Error updating status'}`);
    }
  }

  async function submitModalAction() {
    setModalError('');
    setConfirming(true);
    try {
      if (showModal.type === 'delivered') {
        if (!navigator.geolocation) {
          setModalError('Geolocation is required for proof of delivery.');
          setConfirming(false);
          return;
        }
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            try {
              await api.patch(`/orders/${showModal.order._id}/status`, {
                status: 'delivered',
                providedOtp: otpInput,
                agentLat: pos.coords.latitude,
                agentLng: pos.coords.longitude
              });
              setShowModal(null);
              loadOrders();
            } catch (err) {
              setModalError(err.response?.data?.message || 'Failed to update order');
            } finally {
              setConfirming(false);
            }
          },
          () => {
            setModalError('Failed to get your GPS location. Please allow location access.');
            setConfirming(false);
          },
          { enableHighAccuracy: true, timeout: 5000 }
        );
      } else {
        await api.patch(`/orders/${showModal.order._id}/status`, {
          status: 'failed_attempt',
          failureReason
        });
        setShowModal(null);
        setConfirming(false);
        loadOrders();
      }
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to update order');
      setConfirming(false);
    }
  }

  function startSharing(orderId) {
    if (!navigator.geolocation) {
      setStatusError('Geolocation is not supported on this device.');
      return;
    }
    stopSharing();
    setSharingId(orderId);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        socket?.emit('agent:locationUpdate', {
          orderId,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
      },
      (err) => console.error('Location error:', err.message),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
  }

  function stopSharing() {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setSharingId(null);
  }

  const renderJob = (o, isActive) => (
    <article key={o._id} className="job">
      <div className="job-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="mono" style={{ fontWeight: 500 }}>{o.orderNumber}</span>
          {sharingId === o._id && <span className="live">Sharing GPS</span>}
        </div>
        <StatusBadge status={o.status} />
      </div>

      <div className="job-body">
        <RouteLine from={o.pickupAddress} to={o.dropoffAddress} wrap labels />
        <dl className="kv" style={{ minWidth: 160 }}>
          <dt>Customer</dt><dd>{o.customer?.name || '—'}</dd>
          {o.createdAt && <><dt>Created</dt><dd className="mono" style={{ fontSize: 13 }}>{fmtDate(o.createdAt)}</dd></>}
        </dl>
        {o.failureReason && (
          <div className="fail" style={{ gridColumn: '1 / -1' }}>
            <Icon name="alert" size={13} /> {o.failureReason}
          </div>
        )}
      </div>

      <div className="job-foot">
        {o.customer?.phone && (
          <a href={`tel:${o.customer.phone}`} className="btn btn-sm"><Icon name="phone" /> Call</a>
        )}
        {o.dropoffLocation && (
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${o.dropoffLocation.lat},${o.dropoffLocation.lng}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-sm"
          >
            <Icon name="navigation" /> Navigate
          </a>
        )}

        {isActive && (
          <>
            <span className="spacer" />
            <select
              className="select-sm"
              value=""
              onChange={(e) => updateStatus(o, e.target.value)}
              aria-label={`Update status for ${o.orderNumber}`}
            >
              <option value="" disabled>Update status…</option>
              {AGENT_STATUSES.map(s => (
                <option key={s} value={s}>{statusLabel(s)}</option>
              ))}
            </select>

            {sharingId === o._id ? (
              <button className="btn btn-sm btn-danger" onClick={stopSharing}><Icon name="gps" /> Stop GPS</button>
            ) : (
              <button className="btn btn-sm btn-primary" onClick={() => startSharing(o._id)}><Icon name="gps" /> Share live GPS</button>
            )}
          </>
        )}
      </div>
    </article>
  );

  const list = tab === 'active' ? activeOrders : historyOrders;

  return (
    <div className="page page-narrow" style={{ maxWidth: 880 }}>
      <div className="page-head">
        <div>
          <div className="eyebrow">Delivery agent</div>
          <h1>My deliveries</h1>
          <p>Share your live location while on the road and close each drop with the customer's code.</p>
        </div>
        <div className="segmented" role="group" aria-label="Deliveries">
          <button aria-pressed={tab === 'active'} onClick={() => setTab('active')}>
            Active <span className="count">{activeOrders.length}</span>
          </button>
          <button aria-pressed={tab === 'history'} onClick={() => setTab('history')}>
            History <span className="count">{historyOrders.length}</span>
          </button>
        </div>
      </div>

      {statusError && <div className="error-text" role="alert" style={{ marginBottom: 16 }}>{statusError}</div>}

      {loading ? (
        <div className="stack">{[0, 1].map((i) => <div key={i} className="skeleton" style={{ height: 180 }} />)}</div>
      ) : list.length === 0 ? (
        <div className="panel empty">
          <div className="empty-icon"><Icon name={tab === 'active' ? 'truck' : 'clock'} /></div>
          <h3>{tab === 'active' ? 'No active deliveries' : 'No history yet'}</h3>
          <p>{tab === 'active' ? 'New assignments from dispatch will show up here.' : 'Completed and failed deliveries will be listed here.'}</p>
        </div>
      ) : (
        <div className="stack">{list.map(o => renderJob(o, tab === 'active'))}</div>
      )}

      {showModal && (
        <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowModal(null); }}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-body">
              <div className="eyebrow mono" style={{ marginBottom: 8 }}>{showModal.order.orderNumber}</div>
              <h3 id="modal-title">{showModal.type === 'delivered' ? 'Confirm delivery' : 'Report failed attempt'}</h3>

              {showModal.type === 'delivered' ? (
                <>
                  <p>Ask the customer for their 4-digit delivery code. Your current location is recorded as proof of delivery.</p>
                  <input
                    className="otp-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="••••"
                    autoFocus
                    value={otpInput}
                    onChange={e => setOtpInput(e.target.value.replace(/\D/g, ''))}
                    aria-label="Delivery code"
                  />
                </>
              ) : (
                <>
                  <p>Why couldn't this order be delivered?</p>
                  <select value={failureReason} onChange={e => setFailureReason(e.target.value)} aria-label="Failure reason" autoFocus>
                    {REASONS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </>
              )}

              {modalError && <div className="error-text" role="alert" style={{ marginTop: 12 }}>{modalError}</div>}
            </div>
            <div className="modal-foot">
              <button className="btn" onClick={() => setShowModal(null)}>Cancel</button>
              <button
                className={`btn ${showModal.type === 'delivered' ? 'btn-primary' : 'btn-dark'}`}
                onClick={submitModalAction}
                disabled={confirming}
              >
                {confirming ? 'Confirming…' : showModal.type === 'delivered' ? <><Icon name="check" /> Mark delivered</> : 'Submit report'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
