"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderTree,
  Package,
  ShoppingCart,
  Search,
  Bell,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const NAV = [
  { href: "/", label: "数据概览", icon: LayoutDashboard },
  { href: "/categories", label: "类目管理", icon: FolderTree },
  { href: "/products", label: "商品管理", icon: Package },
  { href: "/orders", label: "订单管理", icon: ShoppingCart },
];

const BREADCRUMB_LABEL: Record<string, string> = {
  "": "数据概览",
  categories: "类目管理",
  products: "商品管理",
  orders: "订单管理",
};

function useBreadcrumb() {
  const pathname = usePathname() || "/";
  const segments = pathname.split("/").filter(Boolean);
  return segments;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const segments = useBreadcrumb();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex h-14 items-center gap-2 border-b border-slate-200 px-5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-white">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <div>
            <div className="text-sm font-semibold leading-tight tracking-tight">电商运营后台</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Commerce Admin</div>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 p-3">
          {NAV.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 transition-colors",
                    active ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600"
                  )}
                  strokeWidth={1.75}
                />
                {item.label}
                {active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <div className="rounded-md bg-slate-50 p-3">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              环境
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Mock 数据
              </Badge>
            </div>
            <div className="mt-2 text-[11px] leading-relaxed text-slate-500">
              当前使用内存数据库模拟接口，重启服务后数据重置
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col md:pl-60">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b border-slate-200 bg-white/80 px-4 backdrop-blur md:px-6">
          <div className="hidden md:block">
            <Breadcrumb segments={segments} />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="全局搜索…"
                className="h-9 w-64 pl-9 text-sm"
              />
            </div>
            <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500 hover:text-slate-900">
              <Bell className="h-4 w-4" strokeWidth={1.75} />
            </Button>
            <div className="flex items-center gap-2 rounded-md border border-slate-200 px-2 py-1.5">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-[10px] font-semibold text-white">
                OP
              </div>
              <div className="hidden text-xs leading-tight md:block">
                <div className="font-medium text-slate-900">运营管理员</div>
                <div className="text-slate-500">admin@shop.co</div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>

        <footer className="border-t border-slate-200 bg-white px-4 py-3 text-center text-[11px] text-slate-400 md:px-8">
          {mounted ? `© ${new Date().getFullYear()} 电商运营管理后台 · Powered by Vibe Coding` : "© 电商运营管理后台 · Powered by Vibe Coding"}
        </footer>
      </div>
    </div>
  );
}

function Breadcrumb({ segments }: { segments: string[] }) {
  if (segments.length === 0) {
    return (
      <div className="text-sm text-slate-500">
        <span className="text-slate-900">数据概览</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1.5 text-sm">
      {segments.map((seg, i) => {
        const isLast = i === segments.length - 1;
        const label = BREADCRUMB_LABEL[seg] || seg;
        return (
          <React.Fragment key={`${seg}-${i}`}>
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-300" />}
            <span className={cn(isLast ? "font-medium text-slate-900" : "text-slate-500")}>
              {label}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
}
