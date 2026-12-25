# Architecture and API notes

## Overview

```
Browser
  pages/        DashboardPage, OrdersPage
  components/   KPI cards, table, filters, pagination, states
  hooks/        useApi (loading, error, refresh), useOrderQuery (page address)
  services/     salesOrders → httpClient → fetch (GET only)
        │  HTTPS, x-assessment-key header
        ▼
hiring.harrisons.my/api/mock/sales-orders
```

It is a static site. The browser calls the API directly, and no server of ours sits in between.

| Folder | Job |
| --- | --- |
| `src/services` | Everything about the API: address, key, requests, checks, errors |
| `src/hooks` | Links the services to React |
| `src/pages` | One file for each screen |
| `src/components` | Reusable parts. They do not call the API, except that `OrderFilters` loads its own option lists through the service |
| `src/layouts` | Sidebar or top navigation |
| `src/utils` | Formatting, page numbers, reading and writing the page address |
| `src/types` | Types for the API data |

## Why this stack

- **React:** the screens are made of parts that depend on changing data, which suits components.
- **TypeScript:** the API field names are unusual (`HAR_TotalSOAmount`), so typing mistakes are caught early.
- **Vite:** fast to start, and it builds plain static files that any host can serve.
- **No data or UI library:** there are two kinds of request and two screens. One small hook is easier to explain than a large package.

## What the API returns

Checked against live responses, API version 1.1.0.

`GET /?page=1&pageSize=2`

```
{
  summary: { total_orders, filtered_orders, open_orders, invoiced_orders,
             delivered_orders, cancelled_orders, total_order_value },
  page, pageSize, total, totalPages, sort, order,
  data: [ { SalesId, SalesName, CustAccount, InventSiteId, SalesStatus,
            CreatedDateTime1, HAR_TotalSOAmount, … } ],
  links: { meta, self }
}
```

`GET /meta` returns the allowed parameters and `facets`: 4 statuses and 8 sites, each with a count. `GET /{SalesId}` returns `{ data: { … } }`. The app does not need this endpoint, because the list already has every column that is shown.

Things that shaped the design:

| Finding | What the app does |
| --- | --- |
| `summary` always covers all 1,200 orders, even with filters on. Only `filtered_orders` changes | KPIs are on the dashboard only. The orders page uses `total` for its count |
| `total_order_value` includes cancelled orders | The KPI card says so |
| No field or document states a currency | Amounts show without one. `VITE_CURRENCY_LABEL` can add it |
| Branches are codes only (`B20`, `KK01`) | Codes are shown as they are. No branch names are invented |
| A page past the end returns 200 with an empty list | The app moves to the last real page |
| `pageSize` above 100 is reduced to 100 | The app offers 10, 25, 50 and 100 |
| Customer name is not a sort field | That column has no sort button |
| CORS allows any origin and the key header | The browser can call the API directly |
| Responses can be cached for 60 seconds, and a shared cache seems to ignore the key. A wrong key got 401 on a new URL, but got data on a URL that was just loaded with the right key | A 401 may not show at once. Refresh skips the browser cache, but data can still be up to 60 seconds old |

## Authentication

`services/config.ts` reads `VITE_ASSESSMENT_KEY` at build time. `services/httpClient.ts` adds it as the `x-assessment-key` header. No other file touches the key. If it is missing, the app makes no request and says what to set.

## Getting data

- `getJson` is the only function that calls `fetch`. Its method is fixed to GET.
- `listOrders` and `getFacets` check the response before the app uses it.
- `useApi` holds the data, error and loading state for a screen.

The dashboard needs one request: the list endpoint gives both the summary and the newest orders. Completed orders = `invoiced_orders + delivered_orders`. No KPI is worked out from the rows on the page.

## Search, filters and pages

1. The user changes a filter.
2. `useOrderQuery` writes it to the page address, for example `#/orders?site=B20&status=Invoiced`, and goes back to page 1.
3. The new address gives a new query, so `useApi` starts a new request with `q`, `site`, `status`, `page`, `pageSize`, `sort` and `order`.

The API does all the filtering, sorting and paging. The browser never filters rows.

## Fewer requests

- Search waits 350 ms after the last key press. Enter searches at once.
- A new request cancels the one before it, so a slow old answer cannot replace a newer one.
- Branch and status lists load once per visit.
- The browser cache is used for the 60 seconds that the API allows. The Refresh button skips it.

## Errors

Every failure becomes an `ApiError` with a clear message: missing key, key not accepted (401/403), not found (404), too many requests (429), server error (5xx), network failure, timeout (15 seconds) or unexpected data. The screen shows the message and a "Try again" button. If the response has a wrong shape, the app shows an error, not figures that might be wrong.

## Deployment

GitHub Actions installs, tests and builds on each push to `main`, then publishes `dist/` to GitHub Pages. The key comes from a repository secret. Asset paths are relative and routes use `#`, so the same build also works on Vercel or Netlify.

## Limits

- The key is visible in the browser. See the README.
- There is no sign-in and no user roles.
- Data loads when a page opens or on Refresh. It does not update by itself.
