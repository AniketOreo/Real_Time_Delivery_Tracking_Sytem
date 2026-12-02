import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import Icon from '../../components/Icon';
import { RouteLine } from '../../components/OrderCard';

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [onlyUnassigned, setOnlyUnassigned] = useState(false);

  function load() {
    Promise.all([
      api.get('/orders').then((res) => setOrders(res.data.orders)),
      api.get('/users/agents').then((res) => setAgents(res.data.agents)),
    ]).finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function assign(orderId, agentId) {
    if (!agentId) return;
    await api.patch(`/orders/${orderId}/assign`, { agentId });
    load();
  }

  const unassignedCount = orders.filter((o) => !o.assignedAgent).length;
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) =>
      (!onlyUnassigned || !o.assignedAgent) &&
      (!q || [o.orderNumber, o.customer?.name, o.pickupAddress, o.dropoffAddress].some((v) => v?.toLowerCase().includes(q)))
    );
  }, [orders, query, onlyUnassigned]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Dispatch</div>
          <h1>Orders</h1>
          <p>Every order in the system. Assign an agent to move it into the delivery queue.</p>
        </div>
      </div>

      <div className="panel panel-flush">
        <div className="panel-head">
          <div className="segmented" role="group" aria-label="Filter">
            <button aria-pressed={!onlyUnassigned} onClick={() => setOnlyUnassigned(false)}>All <span className="count">{orders.length}</span></button>
            <button aria-pressed={onlyUnassigned} onClick={() => setOnlyUnassigned(true)}>Unassigned <span className="count">{unassignedCount}</span></button>
          </div>
          <input
            type="search"
            placeholder="Search order, customer or address"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ maxWidth: 300, minHeight: 34 }}
            aria-label="Search orders"
          />
        </div>

        {loading ? (
          <div className="panel-body stack">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 36 }} />)}</div>
        ) : shown.length === 0 ? (
          <div className="empty">
            <div className="empty-icon"><Icon name="package" /></div>
            <h3>No orders found</h3>
            <p>{orders.length ? 'Try a different search or filter.' : 'Orders placed by customers will appear here.'}</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th style={{ width: '34%' }}>Route</th>
                  <th>Status</th>
                  <th>Agent</th>
                  <th aria-label="Track" />
                </tr>
              </thead>
              <tbody>
                {shown.map((o) => (
                  <tr key={o._id}>
                    <td className="mono" style={{ fontWeight: 500, fontSize: 13 }}>{o.orderNumber}</td>
                    <td>{o.customer?.name || <span className="muted">—</span>}</td>
                    <td style={{ maxWidth: 0 }}><RouteLine from={o.pickupAddress} to={o.dropoffAddress} /></td>
                    <td><StatusBadge status={o.status} /></td>
                    <td>
                      <select
                        className="select-sm"
                        value={o.assignedAgent?._id || ''}
                        onChange={(e) => assign(o._id, e.target.value)}
                        aria-label={`Assign agent to ${o.orderNumber}`}
                        style={{ minWidth: 150, color: o.assignedAgent ? undefined : 'var(--accent-strong)' }}
                      >
                        <option value="">Unassigned</option>
                        {agents.map((a) => (
                          <option key={a._id} value={a._id}>{a.name}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <Link to={`/customer/track/${o._id}`} className="btn btn-ghost btn-sm icon-btn" aria-label={`Track ${o.orderNumber}`} title="Track">
                        <Icon name="chevronRight" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
