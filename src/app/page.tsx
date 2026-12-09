import { readFile } from "node:fs/promises";
import path from "node:path";
import Dashboard from "./dashboard";
import { parseOrderCsv } from "@/lib/csv";

export default async function Home() {
  const csvPath = path.join(process.cwd(), "data", "Store Order History, May to October 2025.csv");
  const rows = parseOrderCsv(await readFile(csvPath, "utf8"));
  const dates = rows.map((row) => row.order_date).sort();
  return <Dashboard rows={rows} minDate={dates[0]} maxDate={dates[dates.length - 1]} />;
}
