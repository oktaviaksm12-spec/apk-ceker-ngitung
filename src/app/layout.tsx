import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ceker Bowl Mercon — Dashboard",
  description: "Manajemen penjualan, HPP, BEP, dan inventaris",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
