import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import Icon from './Icon';

export function RouteLine({ from, to, wrap = false, labels = false }) {
  return (
    <div className={`route-line${wrap ? ' wrap' : ''}`}>
      <span className="node from" />
      <span className="addr" title={from}>{labels && <small>Pickup</small>}{from}</span>
      <span className="node to" />
      <span className="addr" title={to}>{labels && <small>Drop-off</small>}{to}</span>
    </div>
  );
}

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';

// A single row in an order list. Rendered as a link when `linkTo` is given.
export default function OrderCard({ order, linkTo }) {
  const content = (
    <>
      <div>
        <div className="num">{order.orderNumber}</div>
        <div className="date">{fmtDate(order.createdAt)}</div>
      </div>
      <RouteLine from={order.pickupAddress} to={order.dropoffAddress} />
      <div><StatusBadge status={order.status} /></div>
      <Icon name="chevronRight" className="chev" />
    </>
  );
  return linkTo
    ? <Link to={linkTo} className="order-row">{content}</Link>
    : <div className="order-row">{content}</div>;
}
