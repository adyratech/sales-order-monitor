import { useEffect } from 'react';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { OrderFilters } from '../components/OrderFilters';
import { OrderTable } from '../components/OrderTable';
import { PageHeader } from '../components/PageHeader';
import { Pagination } from '../components/Pagination';
import { useApi } from '../hooks/useApi';
import { useOrderQuery } from '../hooks/useOrderQuery';
import { listOrders, toQueryString } from '../services/salesOrders';
import type { SortField } from '../types/salesOrder';
import { formatCount } from '../utils/format';

export function OrdersPage() {
  const { query, update } = useOrderQuery();
  const { data, error, isFetching, updatedAt, refresh } = useApi(toQueryString(query), (options) =>
    listOrders(query, options),
  );
  const hasFilters = Boolean(query.q || query.site || query.status);

  // An old link can point past the last page. Go to the last page instead.
  const lastPage = data && data.total > 0 && data.page > data.totalPages ? data.totalPages : null;
  useEffect(() => {
    if (lastPage && !isFetching) update({ page: lastPage }, { replace: true });
  }, [lastPage, isFetching, update]);

  const sortBy = (sort: SortField) =>
    update({ sort, order: sort === query.sort && query.order === 'asc' ? 'desc' : 'asc' });

  const firstRow = data ? (data.page - 1) * data.pageSize + 1 : 0;
  const resultText = !data
    ? 'Loading orders…'
    : data.data.length === 0
      ? 'No orders to show'
      : `Showing ${formatCount(firstRow)}–${formatCount(firstRow + data.data.length - 1)} of ${formatCount(data.total)} ${hasFilters ? 'matching orders' : 'orders'}`;

  return (
    <>
      <PageHeader
        title="Sales orders"
        description="Search and filter orders from every branch"
        updatedAt={updatedAt}
        isFetching={isFetching}
        onRefresh={refresh}
      />
      <section className="panel">
        <OrderFilters query={query} onChange={update} />
        {error ? (
          <ErrorState error={error} onRetry={refresh} />
        ) : (
          <>
            <p className="result-count" role="status">
              {resultText}
            </p>
            {data?.total === 0 ? (
              <EmptyState
                title={hasFilters ? 'No orders match these filters' : 'No orders yet'}
                message={
                  hasFilters
                    ? 'Check the spelling, or remove a filter to see more orders.'
                    : 'The API returned no sales orders.'
                }
                action={
                  hasFilters
                    ? {
                        label: 'Clear search and filters',
                        onClick: () => update({ q: '', site: '', status: '' }),
                      }
                    : undefined
                }
              />
            ) : (
              <>
                <OrderTable
                  caption="Sales orders"
                  orders={data?.data ?? null}
                  isUpdating={isFetching && data !== null}
                  sorting={{ sort: query.sort, order: query.order, onSort: sortBy }}
                />
                {data && (
                  <Pagination
                    page={data.page}
                    pageSize={query.pageSize}
                    total={data.total}
                    totalPages={data.totalPages}
                    onPage={(page) => update({ page })}
                    onPageSize={(pageSize) => update({ pageSize })}
                  />
                )}
              </>
            )}
          </>
        )}
      </section>
    </>
  );
}
