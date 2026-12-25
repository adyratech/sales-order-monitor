import { Link } from 'react-router';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { KpiCard } from '../components/KpiCard';
import { OrderTable } from '../components/OrderTable';
import { PageHeader } from '../components/PageHeader';
import { StatusBreakdown } from '../components/StatusBreakdown';
import { useApi } from '../hooks/useApi';
import { listOrders } from '../services/salesOrders';
import type { OrderQuery } from '../types/salesOrder';
import { formatAmount, formatCount, formatShare } from '../utils/format';
import { DEFAULT_QUERY } from '../utils/orderQuery';

const RECENT_ORDERS = 8;
const RECENT_QUERY: OrderQuery = { ...DEFAULT_QUERY, pageSize: RECENT_ORDERS };

export function DashboardPage() {
  // One request gives both the summary and the newest orders.
  const { data, error, isFetching, updatedAt, refresh } = useApi('dashboard', (options) =>
    listOrders(RECENT_QUERY, options),
  );
  const summary = data?.summary;
  const completed = summary ? summary.invoiced_orders + summary.delivered_orders : 0;
  const share = (count: number) => `${formatShare(count, summary?.total_orders ?? 0)} of all orders`;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Sales orders across all branches"
        updatedAt={updatedAt}
        isFetching={isFetching}
        onRefresh={refresh}
      />
      {error ? (
        <section className="panel">
          <ErrorState error={error} onRetry={refresh} />
        </section>
      ) : (
        <>
          <dl className="kpis">
            <KpiCard
              label="Total orders"
              icon="orders"
              value={summary ? formatCount(summary.total_orders) : null}
              note="All branches and statuses"
            />
            <KpiCard
              label="Open / pending"
              icon="clock"
              tone="open"
              value={summary ? formatCount(summary.open_orders) : null}
              note={share(summary?.open_orders ?? 0)}
            />
            <KpiCard
              label="Completed"
              icon="check"
              tone="delivered"
              value={summary ? formatCount(completed) : null}
              note={
                summary &&
                `${formatCount(summary.invoiced_orders)} invoiced, ${formatCount(summary.delivered_orders)} delivered`
              }
            />
            <KpiCard
              label="Cancelled"
              icon="cancel"
              tone="cancelled"
              value={summary ? formatCount(summary.cancelled_orders) : null}
              note={share(summary?.cancelled_orders ?? 0)}
            />
            <KpiCard
              label="Total order value"
              icon="value"
              value={summary ? formatAmount(summary.total_order_value) : null}
              note="Includes cancelled orders"
            />
          </dl>
          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-header">
                <h2>Newest orders</h2>
                <Link to="/orders">View all orders</Link>
              </div>
              {data?.data.length === 0 ? (
                <EmptyState title="No orders yet" message="The API returned no sales orders." />
              ) : (
                <OrderTable
                  caption="Newest sales orders"
                  orders={data?.data ?? null}
                  skeletonRows={RECENT_ORDERS}
                  isUpdating={isFetching && data !== null}
                />
              )}
            </section>
            <section className="panel">
              <div className="panel-header">
                <h2>Orders by status</h2>
              </div>
              <div className="panel-body">
                {summary ? (
                  <StatusBreakdown summary={summary} />
                ) : (
                  <span className="skeleton breakdown-skeleton" />
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}
