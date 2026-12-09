# Shopify Merchant Analytics

The first functional version of the merchant analytics dashboard. It reads the provided Shopify order history CSV and presents revenue, best-selling products, sales trends, returns/refunds, and repeat customer rate in a date-filterable dashboard.

## Setup

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Validation

```bash
npm test
npm run build
```

The source dataset is `data/Store Order History, May to October 2025.csv`. The app does not generate or supplement business data. Sales metrics filter on `order_date`; returns and refunds filter on `return_date`. Repeat customer rate uses unique customer/order pairs, so multiple line items in one order count as one order.

## Date ranges

`src/lib/date-utils.ts` exports `resolveDateRange(phrase, referenceDate)`. Pass an explicit reference date (`YYYY-MM-DD` or a `Date`) to get a typed result with `startDate`, `endDate`, and the normalized `period`. Supported phrases are `last week`, `this week`, `last month`, `this month`, `last 7 days`, and `last 30 days`. Unsupported phrases throw `UnsupportedDateRangeError`; malformed reference dates throw `RangeError`.

Weeks run Monday through Sunday. `last week` returns the previous complete Monday–Sunday; `this week` runs from Monday through the reference date. `last month` returns the previous complete calendar month; `this month` runs from its first day through the reference date. The rolling ranges include the reference date and the preceding 6 or 29 days, respectively. The resolver uses UTC calendar arithmetic and `YYYY-MM-DD` date-only values to avoid timezone shifts. These resolved dates can be passed directly to all five analytics functions.

## Project structure

- `src/lib/analytics.ts` — reusable date-range-aware metric functions.
- `src/lib/csv.ts` — CSV parsing for the supplied order history.
- `src/lib/analytics.test.ts` — tests for all five metrics.
- `src/app/dashboard.tsx` — dashboard UI and Recharts visualizations.
