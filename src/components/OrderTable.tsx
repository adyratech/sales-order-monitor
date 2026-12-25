import type { SalesOrder, SortField, SortOrder } from '../types/salesOrder';
import { formatAmount, formatDate } from '../utils/format';
import { StatusBadge } from './StatusBadge';

interface Column {
  label: string;
  /** Left out where the API cannot sort by the column. */
  sort?: SortField;
  className?: string;
}

const COLUMNS: Column[] = [
  { label: 'Order number', sort: 'SalesId' },
  { label: 'Customer' },
  { label: 'Branch', sort: 'InventSiteId' },
  { label: 'Order date', sort: 'CreatedDateTime1' },
  { label: 'Status', sort: 'SalesStatus' },
  { label: 'Amount', sort: 'HAR_TotalSOAmount', className: 'number' },
];

interface Props {
  caption: string;
  /** Null shows loading placeholders. */
  orders: SalesOrder[] | null;
  skeletonRows?: number;
  isUpdating?: boolean;
  sorting?: { sort: SortField; order: SortOrder; onSort: (sort: SortField) => void };
}

// The explicit roles keep this a table for screen readers on small screens,
// where CSS lays each row out as a card.
export function OrderTable({ caption, orders, skeletonRows = 8, isUpdating, sorting }: Props) {
  return (
    <div className={isUpdating ? 'table-wrap is-updating' : 'table-wrap'}>
      <table role="table" aria-busy={orders === null || isUpdating}>
        <caption className="visually-hidden">{caption}</caption>
        <thead role="rowgroup">
          <tr role="row">
            {COLUMNS.map(({ label, sort, className }) => {
              const active = sorting && sort === sorting.sort;
              const direction = sorting?.order === 'asc' ? 'ascending' : 'descending';
              return (
                <th
                  key={label}
                  role="columnheader"
                  scope="col"
                  className={className}
                  aria-sort={active ? direction : undefined}
                >
                  {sorting && sort ? (
                    <button type="button" onClick={() => sorting.onSort(sort)}>
                      {label}
                      <span className="sort-mark" aria-hidden="true">
                        {active ? (sorting.order === 'asc' ? '↑' : '↓') : '↕'}
                      </span>
                    </button>
                  ) : (
                    label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {orders === null
            ? Array.from({ length: skeletonRows }, (_, row) => (
                <tr key={row} role="row" className="skeleton-row">
                  {COLUMNS.map(({ label }) => (
                    <td key={label} role="cell">
                      <span className="skeleton" />
                    </td>
                  ))}
                </tr>
              ))
            : orders.map((order) => (
                <tr key={order.SalesId} role="row">
                  <td role="cell" className="cell-id">
                    {order.SalesId}
                  </td>
                  <td role="cell" className="cell-customer">
                    <span>{order.SalesName || '—'}</span>
                    <small>{order.CustAccount}</small>
                  </td>
                  <td role="cell" className="cell-site">
                    {order.InventSiteId || '—'}
                  </td>
                  <td role="cell" className="cell-date">
                    {formatDate(order.CreatedDateTime1)}
                  </td>
                  <td role="cell" className="cell-status">
                    <StatusBadge status={order.SalesStatus} />
                  </td>
                  <td role="cell" className="cell-amount number">
                    {formatAmount(order.HAR_TotalSOAmount)}
                  </td>
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
