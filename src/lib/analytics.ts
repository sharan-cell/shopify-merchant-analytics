export type OrderRow = {
  order_id: string;
  line_item_id: string;
  order_date: string;
  customer_id: string;
  is_repeat_customer: boolean;
  product_id: string;
  product_title: string;
  product_category: string;
  variant: string;
  quantity: number;
  unit_price: number;
  discount_amount: number;
  line_total: number;
  sales_channel: string;
  fulfillment_status: string;
  returned: boolean;
  return_date: string | null;
  return_reason: string | null;
  refund_amount: number;
};

export type DateValue = string | Date;

export type DateRange = { startDate: DateValue; endDate: DateValue };

const asDateString = (value: DateValue) =>
  value instanceof Date ? value.toISOString().slice(0, 10) : value.slice(0, 10);

const inRange = (value: string | null | undefined, { startDate, endDate }: DateRange) => {
  if (!value) return false;
  const start = asDateString(startDate);
  const end = asDateString(endDate);
  return value >= start && value <= end;
};

const orderRows = (rows: OrderRow[], range: DateRange) =>
  rows.filter((row) => inRange(row.order_date, range));

export function totalRevenue(rows: OrderRow[], startDate: DateValue, endDate: DateValue) {
  return orderRows(rows, { startDate, endDate }).reduce((total, row) => total + row.line_total, 0);
}

export function bestSellingProducts(rows: OrderRow[], startDate: DateValue, endDate: DateValue) {
  const products = new Map<string, { productId: string; name: string; quantity: number; revenue: number }>();
  for (const row of orderRows(rows, { startDate, endDate })) {
    const current = products.get(row.product_id) ?? { productId: row.product_id, name: row.product_title, quantity: 0, revenue: 0 };
    current.quantity += row.quantity;
    current.revenue += row.line_total;
    products.set(row.product_id, current);
  }
  return [...products.values()].sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue);
}

export function salesTrends(rows: OrderRow[], startDate: DateValue, endDate: DateValue) {
  const trends = new Map<string, { date: string; revenue: number; orders: number }>();
  for (const row of orderRows(rows, { startDate, endDate })) {
    const current = trends.get(row.order_date) ?? { date: row.order_date, revenue: 0, orders: 0 };
    current.revenue += row.line_total;
    trends.set(row.order_date, current);
  }
  const ordersByDate = new Map<string, Set<string>>();
  for (const row of orderRows(rows, { startDate, endDate })) {
    const orders = ordersByDate.get(row.order_date) ?? new Set<string>();
    orders.add(row.order_id);
    ordersByDate.set(row.order_date, orders);
  }
  return [...trends.values()]
    .map((trend) => ({ ...trend, orders: ordersByDate.get(trend.date)?.size ?? 0 }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function returnsAndRefunds(rows: OrderRow[], startDate: DateValue, endDate: DateValue) {
  const returnedRows = rows.filter((row) => inRange(row.return_date, { startDate, endDate }) && row.returned);
  const returnedOrders = new Set(returnedRows.map((row) => row.order_id));
  return {
    returnedLineItems: returnedRows.length,
    returnedOrders: returnedOrders.size,
    refundAmount: returnedRows.reduce((total, row) => total + row.refund_amount, 0),
  };
}

export function repeatCustomerRate(rows: OrderRow[], startDate: DateValue, endDate: DateValue) {
  const customers = new Map<string, Set<string>>();
  for (const row of orderRows(rows, { startDate, endDate })) {
    const orders = customers.get(row.customer_id) ?? new Set<string>();
    orders.add(row.order_id);
    customers.set(row.customer_id, orders);
  }
  const repeatCustomers = [...customers.values()].filter((orders) => orders.size > 1).length;
  const totalCustomers = customers.size;
  return {
    rate: totalCustomers ? repeatCustomers / totalCustomers : 0,
    repeatCustomers,
    totalCustomers,
  };
}

