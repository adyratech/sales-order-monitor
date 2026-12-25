import type { Facet, OrderFacets, OrderListResponse, OrderQuery } from '../types/salesOrder';
import { ApiError } from './apiError';
import { getJson, type RequestOptions } from './httpClient';

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null;
const isNumber = (value: unknown) => typeof value === 'number' && Number.isFinite(value);

const SUMMARY_FIELDS = [
  'total_orders',
  'filtered_orders',
  'open_orders',
  'invoiced_orders',
  'delivered_orders',
  'cancelled_orders',
  'total_order_value',
];
const ORDER_TEXT_FIELDS = [
  'SalesId',
  'SalesName',
  'CustAccount',
  'InventSiteId',
  'SalesStatus',
  'CreatedDateTime1',
];

const isOrder = (value: unknown) =>
  isObject(value) &&
  ORDER_TEXT_FIELDS.every((field) => typeof value[field] === 'string') &&
  isNumber(value.HAR_TotalSOAmount);

/** Checks the fields the screens rely on, so bad data never shows as real figures. */
function parseOrderList(body: unknown): OrderListResponse {
  const valid =
    isObject(body) &&
    isObject(body.summary) &&
    SUMMARY_FIELDS.every((field) => isNumber((body.summary as Json)[field])) &&
    ['page', 'pageSize', 'total', 'totalPages'].every((field) => isNumber(body[field])) &&
    Array.isArray(body.data) &&
    body.data.every(isOrder);
  if (!valid) throw new ApiError('invalid-response');
  return body as unknown as OrderListResponse;
}

function parseFacets(body: unknown): OrderFacets {
  const isFacetList = (value: unknown): value is Facet[] =>
    Array.isArray(value) &&
    value.every((item) => isObject(item) && typeof item.value === 'string' && isNumber(item.count));

  const facets = isObject(body) ? body.facets : undefined;
  if (!isObject(facets) || !isFacetList(facets.statuses) || !isFacetList(facets.sites)) {
    throw new ApiError('invalid-response');
  }
  return { statuses: facets.statuses, sites: facets.sites };
}

/** Builds the query string. Empty filters are left out. */
export function toQueryString(query: OrderQuery): string {
  const params = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sort: query.sort,
    order: query.order,
  });
  if (query.status) params.set('status', query.status);
  if (query.site) params.set('site', query.site);
  if (query.q) params.set('q', query.q);
  return `?${params}`;
}

export async function listOrders(query: OrderQuery, options?: RequestOptions) {
  return parseOrderList(await getJson(toQueryString(query), options));
}

let facetsRequest: Promise<OrderFacets> | null = null;

/** Statuses and branches for the filter lists. Loaded once, then reused. */
export function getFacets(): Promise<OrderFacets> {
  facetsRequest ??= getJson('/meta')
    .then(parseFacets)
    .catch((error: unknown) => {
      facetsRequest = null; // Let the next call try again.
      throw error;
    });
  return facetsRequest;
}
