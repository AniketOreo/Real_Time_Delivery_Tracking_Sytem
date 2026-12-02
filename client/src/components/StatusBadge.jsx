export const STATUS_LABELS = {
  pending: 'Pending',
  ready_to_ship: 'Ready to ship',
  picked_up: 'Picked up',
  in_transit: 'In transit',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  failed_attempt: 'Failed attempt',
  cancelled: 'Cancelled',
  rto: 'Returned to origin'
};

// The API stores "picked up" with a space; normalise for class names/labels.
const key = (s) => String(s).trim().replace(/\s+/g, '_');

export const statusLabel = (s) => STATUS_LABELS[key(s)] || key(s).replace(/_/g, ' ');

export default function StatusBadge({ status }) {
  return <span className={`badge ${key(status)}`}>{statusLabel(status)}</span>;
}
