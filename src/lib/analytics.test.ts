import { describe, expect, it } from "vitest";
import { bestSellingProducts, repeatCustomerRate, returnsAndRefunds, salesTrends, totalRevenue, type OrderRow } from "./analytics";

const row = (overrides: Partial<OrderRow>): OrderRow => ({ order_id: "#1", line_item_id: "LI-1", order_date: "2025-01-01", customer_id: "C-1", is_repeat_customer: false, product_id: "P-1", product_title: "Product", product_category: "Category", variant: "One", quantity: 1, unit_price: 10, discount_amount: 0, line_total: 10, sales_channel: "Online", fulfillment_status: "fulfilled", returned: false, return_date: null, return_reason: null, refund_amount: 0, ...overrides });
const rows: OrderRow[] = [
  row({ order_id: "#1", line_item_id: "LI-1", customer_id: "C-1", product_id: "P-1", product_title: "Tee", quantity: 2, line_total: 20 }),
  row({ order_id: "#1", line_item_id: "LI-2", customer_id: "C-1", product_id: "P-2", product_title: "Hat", quantity: 1, line_total: 15 }),
  row({ order_id: "#2", order_date: "2025-01-02", customer_id: "C-2", product_id: "P-1", product_title: "Tee", quantity: 3, line_total: 30, returned: true, return_date: "2025-01-04", refund_amount: 30 }),
  row({ order_id: "#3", order_date: "2025-01-05", customer_id: "C-1", product_id: "P-2", product_title: "Hat", line_total: 15, returned: true, return_date: "2025-01-06", refund_amount: 15 }),
];

describe("merchant analytics", () => {
  it("calculates revenue using line totals in the order date range", () => expect(totalRevenue(rows, "2025-01-01", "2025-01-02")).toBe(65));
  it("ranks products by quantity", () => expect(bestSellingProducts(rows, "2025-01-01", "2025-01-05")).toEqual([{ productId: "P-1", name: "Tee", quantity: 5, revenue: 50 }, { productId: "P-2", name: "Hat", quantity: 2, revenue: 30 }]));
  it("groups sales trends by date and counts unique orders", () => expect(salesTrends(rows, "2025-01-01", "2025-01-05")).toEqual([{ date: "2025-01-01", revenue: 35, orders: 1 }, { date: "2025-01-02", revenue: 30, orders: 1 }, { date: "2025-01-05", revenue: 15, orders: 1 }]));
  it("uses return date for refunds and returns", () => expect(returnsAndRefunds(rows, "2025-01-04", "2025-01-04")).toEqual({ returnedLineItems: 1, returnedOrders: 1, refundAmount: 30 }));
  it("deduplicates line items for repeat customer rate", () => expect(repeatCustomerRate(rows, "2025-01-01", "2025-01-05")).toEqual({ rate: 0.5, repeatCustomers: 1, totalCustomers: 2 }));
});
