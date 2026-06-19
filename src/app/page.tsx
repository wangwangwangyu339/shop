"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";
import { STATUS_META } from "@/lib/mock-db";
import {
  TrendingUp,
  Package,
  ShoppingCart,
  AlertTriangle,
  FolderTree,
  ArrowUpRight,
} from "lucide-react";

type Stats = {
  totalRevenue: number;
  orderCount: number;
  productCount: number;
  activeProductCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  categoryCount: number;
  orderStatusGroups: Record<string, number>;
  trend: Array<{ date: string; amount: number; count: number }>;
  topProducts: Array<{ id: string; name: string; sales: number; stock: number; cover: string }>;
  recentOrders: Array<{
    id: string;
    orderNo: string;
    customer: string;
    totalAmount: number;
    status: keyof typeof STATUS_META.order;
    createdAt: string;
  }>;
};

function formatCurrency(n: number) {
  return `¥${n.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = Date.now();
  const diff = now - d.getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "刚刚";
  if (min < 60) return `${min} 分钟前`;
  if (min < 1440) return `${Math.floor(min / 60)} 小时前`;
  return `${Math.floor(min / 1440)} 天前`;
}

export default function DashboardPage() {
  const [stats, setStats] = React.useState<Stats | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/stats");
        const json = await res.json();
        if (!cancelled && json.success) setStats(json.data);
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading || !stats) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-lg border border-slate-200 bg-white" />
          ))}
        </div>
      </div>
    );
  }

  const maxAmount = Math.max(...stats.trend.map((t) => t.amount), 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">数据概览</h1>
          <p className="mt-1 text-sm text-slate-500">
            实时监控店铺核心经营指标，驱动精细化运营决策
          </p>
        </div>
        <div className="text-xs text-slate-400">
          数据更新于 {new Date().toLocaleString("zh-CN", { hour12: false })}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={<TrendingUp className="h-4 w-4" />}
          label="累计营收"
          value={formatCurrency(stats.totalRevenue)}
          tone="indigo"
          trend="+12.4%"
          trendLabel="较上周"
        />
        <KpiCard
          icon={<ShoppingCart className="h-4 w-4" />}
          label="订单总数"
          value={stats.orderCount.toLocaleString()}
          tone="sky"
          trend="+8.2%"
          trendLabel="较上周"
        />
        <KpiCard
          icon={<Package className="h-4 w-4" />}
          label="在售商品"
          value={`${stats.activeProductCount} / ${stats.productCount}`}
          tone="emerald"
        />
        <KpiCard
          icon={<AlertTriangle className="h-4 w-4" />}
          label="库存预警"
          value={`${stats.lowStockCount + stats.outOfStockCount}`}
          tone="amber"
          trendLabel="需补货"
        />
      </div>

      {/* Chart + Status */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <CardTitle className="text-sm font-medium uppercase tracking-wider text-slate-500">
                7 日营收趋势
              </CardTitle>
              <div className="mt-1 text-xl font-semibold tabular-nums text-slate-900">
                {formatCurrency(stats.trend.reduce((s, d) => s + d.amount, 0))}
              </div>
            </div>
            <div className="text-xs text-slate-500">
              共 {stats.trend.reduce((s, d) => s + d.count, 0)} 笔订单
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex h-44 items-end gap-3">
              {stats.trend.map((d) => {
                const h = (d.amount / maxAmount) * 100;
                return (
                  <div key={d.date} className="group flex flex-1 flex-col items-center gap-2">
                    <div className="relative w-full">
                      <div
                        className="mx-auto w-full max-w-[42px] rounded-t-md bg-indigo-500/85 transition-all group-hover:bg-indigo-600"
                        style={{ height: `${Math.max(4, h)}%`, minHeight: "4px" }}
                      />
                      <div className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-2 py-0.5 text-[11px] text-white group-hover:block">
                        {formatCurrency(d.amount)}
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-500">{d.date}</div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-slate-100 pb-4">
            <CardTitle className="text-sm font-medium uppercase tracking-wider text-slate-500">
              订单状态分布
            </CardTitle>
            <div className="mt-1 text-xl font-semibold text-slate-900">
              {stats.orderCount} 笔
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <ul className="space-y-3">
              {(Object.keys(STATUS_META.order) as Array<keyof typeof STATUS_META.order>).map((k) => {
                const count = stats.orderStatusGroups[k] || 0;
                const ratio = stats.orderCount > 0 ? (count / stats.orderCount) * 100 : 0;
                return (
                  <li key={k}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <StatusBadge tone={STATUS_META.order[k].tone}>{STATUS_META.order[k].label}</StatusBadge>
                      <span className="tabular-nums text-slate-500">
                        {count} 笔 · {ratio.toFixed(0)}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={cn("h-full rounded-full", {
                          "bg-amber-500": k === "pending_pay",
                          "bg-sky-500": k === "paid" || k === "shipped",
                          "bg-emerald-500": k === "completed",
                          "bg-rose-500": k === "cancelled",
                        })}
                        style={{ width: `${ratio}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Top products + Recent orders */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4">
            <CardTitle className="text-sm font-medium uppercase tracking-wider text-slate-500">
              热销商品 TOP 5
            </CardTitle>
            <a href="/products" className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700">
              查看全部 <ArrowUpRight className="h-3 w-3" />
            </a>
          </CardHeader>
          <CardContent className="pt-3">
            <ul className="divide-y divide-slate-100">
              {stats.topProducts.map((p, i) => (
                <li key={p.id} className="flex items-center gap-3 py-2.5">
                  <span className="w-5 text-center text-xs font-semibold tabular-nums text-slate-400">
                    {i + 1}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.cover} alt={p.name} className="h-9 w-9 rounded object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-slate-900">{p.name}</div>
                    <div className="text-[11px] text-slate-500">库存 {p.stock}</div>
                  </div>
                  <div className="text-right text-sm font-semibold tabular-nums text-slate-900">
                    {p.sales}
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4">
            <CardTitle className="text-sm font-medium uppercase tracking-wider text-slate-500">
              最新订单
            </CardTitle>
            <a href="/orders" className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700">
              查看全部 <ArrowUpRight className="h-3 w-3" />
            </a>
          </CardHeader>
          <CardContent className="pt-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="pb-2 font-medium">订单号</th>
                  <th className="pb-2 font-medium">客户</th>
                  <th className="pb-2 font-medium text-right">金额</th>
                  <th className="pb-2 font-medium">状态</th>
                  <th className="pb-2 font-medium text-right">时间</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((o) => (
                  <tr key={o.id} className="border-t border-slate-100">
                    <td className="py-2.5 font-mono text-xs text-slate-700">{o.orderNo}</td>
                    <td className="py-2.5 text-slate-700">{o.customer}</td>
                    <td className="py-2.5 text-right font-semibold tabular-nums text-slate-900">
                      {formatCurrency(o.totalAmount)}
                    </td>
                    <td className="py-2.5">
                      <StatusBadge tone={STATUS_META.order[o.status].tone}>
                        {STATUS_META.order[o.status].label}
                      </StatusBadge>
                    </td>
                    <td className="py-2.5 text-right text-xs text-slate-500">
                      {formatTime(o.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <QuickLink
          href="/categories"
          icon={<FolderTree className="h-5 w-5" />}
          title="类目管理"
          desc={`已配置 ${stats.categoryCount} 个类目`}
        />
        <QuickLink
          href="/products"
          icon={<Package className="h-5 w-5" />}
          title="商品管理"
          desc={`在售 ${stats.activeProductCount} · 预警 ${stats.lowStockCount + stats.outOfStockCount}`}
        />
        <QuickLink
          href="/orders"
          icon={<ShoppingCart className="h-5 w-5" />}
          title="订单管理"
          desc={`共 ${stats.orderCount} 笔订单`}
        />
      </div>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  tone,
  trend,
  trendLabel,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: "indigo" | "sky" | "emerald" | "amber";
  trend?: string;
  trendLabel?: string;
}) {
  const toneClass = {
    indigo: "bg-indigo-50 text-indigo-600",
    sky: "bg-sky-50 text-sky-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  }[tone];
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className={cn("flex h-8 w-8 items-center justify-center rounded-md", toneClass)}>
            {icon}
          </div>
          {trend && (
            <span className="inline-flex items-center gap-0.5 text-xs font-medium text-emerald-600">
              <TrendingUp className="h-3 w-3" />
              {trend}
            </span>
          )}
        </div>
        <div className="mt-3 text-2xl font-semibold tabular-nums tracking-tight text-slate-900">
          {value}
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
          <span>{label}</span>
          {trendLabel && (
            <>
              <span className="text-slate-300">·</span>
              <span>{trendLabel}</span>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function QuickLink({
  href,
  icon,
  title,
  desc,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <a
      href={href}
      className="group flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-indigo-200 hover:bg-indigo-50/40"
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 text-slate-600 group-hover:bg-indigo-100 group-hover:text-indigo-600">
        {icon}
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium text-slate-900">{title}</div>
        <div className="text-xs text-slate-500">{desc}</div>
      </div>
      <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-indigo-500" />
    </a>
  );
}
