import { Link } from 'react-router';
import type { OrderSummary } from '../types/salesOrder';
import { formatCount, formatShare } from '../utils/format';
import { statusTone } from '../utils/status';

/** Every number here comes from the API summary. */
export function StatusBreakdown({ summary }: { summary: OrderSummary }) {
  const rows = [
    { status: 'Open order', count: summary.open_orders },
    { status: 'Invoiced', count: summary.invoiced_orders },
    { status: 'Delivered', count: summary.delivered_orders },
    { status: 'Cancelled', count: summary.cancelled_orders },
  ];

  return (
    <>
      <div className="status-bar" aria-hidden="true">
        {rows.map(({ status, count }) => (
          <span key={status} className={`tone-${statusTone(status)}`} style={{ flexGrow: count }} />
        ))}
      </div>
      <ul className="status-list">
        {rows.map(({ status, count }) => (
          <li key={status}>
            <Link to={`/orders?status=${encodeURIComponent(status)}`}>
              <span className={`dot tone-${statusTone(status)}`} />
              <span className="status-name">{status}</span>
              <strong>{formatCount(count)}</strong>
              <span className="status-share">{formatShare(count, summary.total_orders)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
