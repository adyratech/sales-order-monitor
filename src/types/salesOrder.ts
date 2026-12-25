/**
 * Types for the sales-orders API. Field names were checked against live
 * responses (API version 1.1.0). Each order has more fields than this; only
 * the ones the app reads are typed.
 */
export interface SalesOrder {
  SalesId: string;
  SalesName: string;
  CustAccount: string;
  InventSiteId: string;
  SalesStatus: string;
  CreatedDateTime1: string;
  HAR_TotalSOAmount: number;
}

/** Always covers the whole dataset. Filters change `filtered_orders` only. */
export interface OrderSummary {
  total_orders: number;
  filtered_orders: number;
  open_orders: number;
  invoiced_orders: number;
  delivered_orders: number;
  cancelled_orders: number;
  total_order_value: number;
}

export interface OrderListResponse {
  summary: OrderSummary;
  page: number;
  pageSize: number;
  /** Number of orders that match the current filters. */
  total: number;
  totalPages: number;
  data: SalesOrder[];
}

export interface Facet {
  value: string;
  count: number;
}

export interface OrderFacets {
  statuses: Facet[];
  sites: Facet[];
}

/** The only sort fields that the API's /meta endpoint lists. */
export const SORT_FIELDS = [
  'SalesId',
  'CreatedDateTime1',
  'HAR_TotalSOAmount',
  'SalesStatus',
  'InventSiteId',
] as const;

export type SortField = (typeof SORT_FIELDS)[number];
export type SortOrder = 'asc' | 'desc';

export interface OrderQuery {
  page: number;
  pageSize: number;
  status: string;
  site: string;
  q: string;
  sort: SortField;
  order: SortOrder;
}
