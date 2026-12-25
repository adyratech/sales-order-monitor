import { SORT_FIELDS, type OrderQuery, type SortField } from '../types/salesOrder';

export const PAGE_SIZES = [10, 25, 50, 100]; // The API allows 100 at most.

export const DEFAULT_QUERY: OrderQuery = {
  page: 1,
  pageSize: 25,
  status: '',
  site: '',
  q: '',
  sort: 'CreatedDateTime1',
  order: 'desc',
};

/** Reads the page address. Anything invalid falls back to the default. */
export function readQuery(params: URLSearchParams): OrderQuery {
  const page = Number(params.get('page'));
  const pageSize = Number(params.get('pageSize'));
  const sort = params.get('sort') as SortField;
  const order = params.get('order');
  return {
    page: Number.isInteger(page) && page > 0 ? page : DEFAULT_QUERY.page,
    pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : DEFAULT_QUERY.pageSize,
    status: params.get('status') ?? '',
    site: params.get('site') ?? '',
    q: (params.get('q') ?? '').trim(),
    sort: SORT_FIELDS.includes(sort) ? sort : DEFAULT_QUERY.sort,
    order: order === 'asc' || order === 'desc' ? order : DEFAULT_QUERY.order,
  };
}

/** Writes only the values that differ from the default, to keep links short. */
export function writeQuery(query: OrderQuery): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of Object.keys(DEFAULT_QUERY) as (keyof OrderQuery)[]) {
    if (query[key] !== DEFAULT_QUERY[key]) params.set(key, String(query[key]));
  }
  return params;
}

/** Any change except a page change goes back to page 1. */
export function changeQuery(query: OrderQuery, change: Partial<OrderQuery>): OrderQuery {
  return { ...query, page: 1, ...change };
}
