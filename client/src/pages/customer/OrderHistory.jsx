import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import OrderCard from '../../components/OrderCard';
import Icon from '../../components/Icon';

const DONE = ['delivered', 'cancelled', 'rto'];

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/orders/mine').then((res) => setOrders(res.data.orders)).finally(() => setLoading(false));
  }, []);

  const active = useMemo(() => orders.filter((o) => !DONE.includes(o.status)), [orders]);
  const shown = filter === 'active' ? active : filter === 'done' ? orders.filter((o) => DONE.includes(o.status)) : orders;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow">Customer</div>
          <h1>My orders</h1>
          <p>Track active deliveries and look back at past shipments.</p>
        </div>
        <div className="actions">
          <Link to="/customer/place-order" className="btn btn-primary"><Icon name="plus" /> New order</Link>
        </div>
      </div>

      <div className="panel panel-flush">
        <div className="panel-head">
          <div className="segmented" role="group" aria-label="Filter orders">
            <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All <span className="count">{orders.length}</span></button>
            <button aria-pressed={filter === 'active'} onClick={() => setFilter('active')}>Active <span className="count">{active.length}</span></button>
            <button aria-pressed={filter === 'done'} onClick={() => setFilter('done')}>Completed <span className="count">{orders.length - active.length}</span></button>
          </div>
        </div>

        {loading && (
          <div className="panel-body stack">
            {[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 44 }} />)}
          </div>
        )}

        {!loading && shown.length === 0 && (
          <div className="empty">
            <div className="empty-icon"><Icon name="package" /></div>
            <h3>{orders.length === 0 ? 'No orders yet' : 'Nothing here'}</h3>
            <p>{orders.length === 0 ? 'Place your first order to start tracking it live.' : 'No orders match this filter.'}</p>
            {orders.length === 0 && <Link to="/customer/place-order" className="btn btn-dark">Place an order</Link>}
          </div>
        )}

        {!loading && shown.length > 0 && (
          <div className="order-list">
            {shown.map((o) => (
              <OrderCard key={o._id} order={o} linkTo={`/customer/track/${o._id}`} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
