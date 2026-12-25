# Testing

Checks were run by Claude (AI) on 25 December 2026. Each section says what was real and what was simulated.

## 1. Unit tests: `npm test`

20 tests, all passing. They replace `fetch`, so they do not call the API. They cover the key header, GET only, the query string, each error type, the timeout, bad responses, going back to page 1, page numbers and formatting.

## 2. Service code against the live API

The app's service code was bundled and run in a desktop browser from another website (`https://example.com`), so real CORS rules applied.

| Check | Result |
| --- | --- |
| Summary | 1,200 orders: 420 open, 360 invoiced, 300 delivered, 120 cancelled. Value 998,244.30 |
| Summary compared with all 1,200 rows added up | Same |
| Each of the 4 statuses | Count matches `/meta`, and the rows checked (up to 100 each) have that status |
| Each of the 8 branches | Count matches `/meta`, and the rows checked (up to 100 each) have that branch |
| Search `Siti` | 120 orders, and the 100 rows checked contain "Siti" |
| `Siti` + `B20` + `Open order` | 6 orders, all three filters match |
| 12 pages of 100 | 1,200 rows, no repeats |
| Page 48 of 48 at 25 rows | 25 rows |
| 5 sort fields, both directions | First 100 rows in the right order |
| Search with no match | 0 rows, no error |
| No key, or a wrong key, on a new URL (plain `fetch`) | 401 |

## 3. Screens with a simulated API

The built app ran in Chromium. A test script outside this repository answered the API calls, so slow, failing and empty answers could be forced.

| Check | Result |
| --- | --- |
| Dashboard makes one request | Pass |
| Fast typing sends one request | Pass |
| Combined filters, and back to page 1 | Pass |
| Filter changed while still typing: both are kept | Pass |
| Reset, Back button, sorting, page past the end | Pass |
| Loading and empty states | Pass |
| Errors: 500, 401, network failure. Then "Try again" | Pass |
| No sideways page scroll at 320, 390, 768, 1024 and 1280 px | Pass |
| Only GET requests, each with the key header | Pass |

## 4. The deployed site with live data

Run on https://adyratech.github.io/sales-order-monitor/ in a desktop browser.

| Check | Result |
| --- | --- |
| KPIs | 1,200 total, 420 open, 660 completed, 120 cancelled, value 998,244.30. Same as section 2 |
| Newest orders and orders by status | Real API records and counts |
| Page 2 | Rows 26–50 of 1,200 |
| Typing `Siti` quickly | One request, 120 orders |
| `Siti` + `B20` + `Open order` | 6 orders, all correct |
| Search `zzzz`, then clear | Empty state, then all 1,200 orders |
| Sort by amount | Lowest amount first |
| Simulated network failure, then "Try again" | Error state, then the data came back |
| Request methods used by the app | GET only |
| Console | No messages |

This test found one layout problem: near 1024 px wide, order numbers broke onto two lines. It was fixed by moving to the top navigation at 1100 px and widening the column.

## 5. Not checked yet

- Real phones and tablets. Only browser window sizes were used.
- Safari and Firefox.
- A screen reader.
