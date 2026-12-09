# Reusable prompt: Shopify analytics metric development

Copy this prompt into a future Codex task when adding or changing an analytics metric:

```text
Work in this Shopify merchant analytics dashboard. Follow AGENTS.md and inspect the current implementation and tests before editing.

Metric request:
[Describe the metric and desired behavior here.]

Before implementation, state:
1. The exact formula, including numerator, denominator, aggregation, and treatment of duplicates.
2. The required columns from the provided Shopify CSV and how missing values will be handled. Inspect the actual CSV headers and representative rows; do not assume fields (including inventory quantities) exist.
3. The date column that controls filtering, or state why the metric is not date-filtered.
4. The typed return structure and expected behavior for empty or invalid input.

Implementation rules:
- Analytics are calculated by reusable, typed, independently testable TypeScript functions. Do not guess metrics with AI or fabricate business data.
- Keep calculation logic separate from UI and AI logic.
- Reuse src/lib/date-utils.ts for natural-language date ranges. Metric functions receive resolved startDate and endDate. Never independently guess boundaries: weeks start Monday; last week is the previous complete Monday–Sunday; this week is Monday through today; last month is the prior complete calendar month; this month is its first day through today; last 7 days includes today and the preceding 6 days; last 30 days includes today and the preceding 29 days.
- Preserve existing metric definitions unless this request explicitly changes one:
  - Total revenue: sum line_total filtered by order_date.
  - Best-selling products: rank by quantity sold filtered by order_date.
  - Sales trends: aggregate revenue over time using order_date.
  - Returns and refunds: filter with return_date and calculate refunds from refund_amount.
  - Repeat customer rate: distinct order IDs per customer; repeat customers divided by total unique customers. Never count line items as separate orders.
- Do not modify unrelated working behavior. Handle empty datasets, invalid dates, and missing values safely, without silently guessing.
- Add or update unit tests for the changed metric, including relevant boundary, duplicate, empty, invalid, and missing-value cases.
- Update README.md when metric behavior changes.
- Run the test suite before completion and report the commands and results. If a test cannot run, explain the specific reason.

At completion, summarize the formula, CSV columns and date column used, files changed, and test results.
```
