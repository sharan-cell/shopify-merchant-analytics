<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project context

This repository is a Shopify merchant analytics dashboard. Analytics calculations must be implemented as explicit, typed TypeScript functions. Do not guess, infer, or fabricate business metrics with AI.

## Existing metrics and calculation rules

- **Total revenue:** sum `line_total` for rows whose `order_date` is in the selected range.
- **Best-selling products:** rank products by summed `quantity` for rows whose `order_date` is in the selected range.
- **Sales trends:** aggregate revenue over time using `line_total`, grouped by `order_date`.
- **Returns and refunds:** filter the return period using `return_date`; calculate refunded value from `refund_amount`.
- **Repeat customer rate:** count distinct `order_id` values per customer, not line items. Divide the number of customers with more than one distinct order by the total number of unique customers in the selected period.

Preserve these definitions when modifying existing metric behavior. Keep each metric reusable, typed, and independently testable.

## Date handling

- Reuse `src/lib/date-utils.ts` to resolve natural-language date ranges.
- Metric functions accept resolved `startDate` and `endDate` values. Keep resolution logic separate from metric calculations.
- Weeks start on Monday.
- `last week` means the previous complete Monday–Sunday.
- `this week` means Monday through today.
- `last month` means the previous complete calendar month.
- `this month` means the first day of the current month through today.
- `last 7 days` includes today and the previous 6 days.
- `last 30 days` includes today and the previous 29 days.
- Never let AI independently guess date boundaries. Pass an explicit reference date to the date resolver when deterministic behavior is needed.

## Dataset rules

- The provided Shopify order history CSV is the source of truth.
- Never invent missing values or create fake business data to fill gaps.
- Inspect the actual CSV columns and representative rows before changing calculations.
- Do not assume inventory quantities or inventory history exist in the dataset.
- Treat missing values safely and preserve the distinction between missing data and a real zero.

## Development rules

- Keep metric calculations separate from UI and AI logic.
- Add or update focused tests whenever a metric changes. Cover date filtering, duplicate line items where relevant, empty input, invalid dates, and missing values as applicable.
- Handle empty datasets, invalid dates, and missing values safely without silently producing misleading results.
- Update `README.md` whenever metric behavior changes.
- Run the test suite before considering a metric change complete; report any tests that could not be run and why.

## Adding a metric

Before implementing a new metric, document:

1. Its formula and what each part means.
2. The CSV columns it requires and how missing values are handled.
3. Which date column controls its date range, if applicable.
4. Its typed return structure and behavior for empty input.

Then implement and test the calculation in the analytics layer, keeping it independent of presentation and AI code. Update the README with the metric's behavior.
