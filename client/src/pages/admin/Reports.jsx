import { useEffect, useState } from 'react';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';
import Icon from '../../components/Icon';

function formatDuration(minutes) {
  if (minutes === null || minutes === undefined) return { v: '—', u: '' };
  if (minutes < 60) return { v: minutes, u: 'm' };
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return { v: mins > 0 ? `${hours}h ${mins}` : hours, u: mins > 0 ? 'm' : 'h' };
}

// Status colour for bar fills; mirrors the badge palette.
const BAR_COLOR = {
  pending: 'var(--s-grey)', ready_to_ship: 'var(--s-orange)', 'picked up': 'var(--s-violet)', picked_up: 'var(--s-violet)',
  in_transit: 'var(--s-blue)', out_for_delivery: 'var(--s-amber)', delivered: 'var(--s-green)',
  failed_attempt: 'var(--s-red)', cancelled: 'var(--s-red)', rto: 'var(--s-red)',
};

export default function Reports() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/users/reports/summary').then((res) => setData(res.data));
  }, []);

  if (!data) {
    return (
      <div className="page">
        <div className="skeleton" style={{ height: 30, width: 240, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 96, marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 280 }} />
      </div>
    );
  }

  const dur = formatDuration(data.avgDeliveryDurationMinutes);
  const maxCount = Math.max(1, ...data.statusCounts.map((s) => s.count));
  const statusTotal = data.statusCounts.reduce((sum, s) => sum + s.count, 0) || 1;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Analytics</div>
          <h1>Performance</h1>
          <p>How the fleet is doing across all orders to date.</p>
        </div>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="label"><Icon name="package" /> Total orders</div>
          <div className="value">{data.totalOrders}</div>
        </div>
        <div className="stat">
          <div className="label"><Icon name="clock" /> On-time rate</div>
          <div className="value">{data.onTimeRate === null ? '—' : <>{data.onTimeRate}<small>%</small></>}</div>
        </div>
        <div className="stat">
          <div className="label"><Icon name="truck" /> Active now</div>
          <div className="value">{data.activeDeliveries}</div>
        </div>
        <div className="stat">
          <div className="label"><Icon name="gps" /> Avg. delivery time</div>
          <div className="value">{dur.v}{dur.u && <small>{dur.u}</small>}</div>
        </div>
      </div>

      <div className="split" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)' }}>
        <div className="panel">
          <div className="panel-head"><h3>Orders by status</h3></div>
          <div className="panel-body">
            {data.statusCounts.length === 0 ? <p className="muted">No orders yet.</p> : (
              <div className="bars">
                {data.statusCounts.slice().sort((a, b) => b.count - a.count).map((s) => (
                  <div key={s._id} className="bar-row">
                    <div><StatusBadge status={s._id} /></div>
                    <div className="bar-track" title={`${Math.round((s.count / statusTotal) * 100)}%`}>
                      <div className="bar-fill" style={{ width: `${(s.count / maxCount) * 100}%`, color: BAR_COLOR[s._id] || 'var(--ink-3)' }} />
                    </div>
                    <div className="mono" style={{ textAlign: 'right' }}>{s.count}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="panel panel-flush">
          <div className="panel-head"><h3>Deliveries per agent</h3></div>
          {data.perAgent.length === 0 ? <div className="panel-body muted">No agents have been assigned orders yet.</div> : (
            <table className="data-table">
              <thead><tr><th>Agent</th><th className="num">Assigned</th><th className="num">Delivered</th><th className="num">Rate</th></tr></thead>
              <tbody>
                {data.perAgent.map((a) => (
                  <tr key={a.agentId}>
                    <td>
                      <div className="cell-person">
                        <span className="avatar">{a.name?.[0]?.toUpperCase()}</span>
                        {a.name}
                      </div>
                    </td>
                    <td className="num">{a.total}</td>
                    <td className="num">{a.delivered}</td>
                    <td className="num">{a.total ? `${Math.round((a.delivered / a.total) * 100)}%` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
