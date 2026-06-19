import type { Metadata } from "next";
import { Inspector } from "react-dev-inspector";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";

export const metadata: Metadata = {
  title: {
    default: "电商运营管理后台",
    template: "%s · 电商运营管理后台",
  },
  description: "类目、商品、订单一站式电商运营管理后台",
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234f46e5' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/%3E%3Cpolyline points='9 22 9 12 15 12 15 22'/%3E%3C/svg%3E",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.COZE_PROJECT_ENV === "DEV";

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="antialiased">
        {isDev && <Inspector />}
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
