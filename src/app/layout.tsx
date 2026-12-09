import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Store performance | Shopify Merchant Analytics",
  description: "A focused view of revenue, products, sales trends, returns, and repeat customers.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
