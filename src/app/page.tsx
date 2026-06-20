"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import Link from "next/link";
import {
  TrendingUp,
  Package,
  ShoppingCart,
  AlertTriangle,
  Tag,
  Layers,
  FolderTree,
  Receipt,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  Wallet,
} from "lucide-react";
import { Section } from "@/components/section";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";

interface Stats {
  totalRevenue: number;
  orderCount: number;
  productCount: number;
  activeProductCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  categoryCount: number;
  brandCount: number;
  specCount: number;
  orderStatusGroups: Record<string, number>;
  trend: { date: string; amount: number; count: number }[];
  topProducts: { id: string; name: string; sales: number; stock: number; cover: string }[];
}

interface Order {
  id: string;
  orderNo: string;
  customer: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

const ORDER_STATUS_LABEL: Record<string, { label: string; kind: "warning" | "info" | "success" | "neutral" | "danger" }> = {
  pending_pay: { label: "待支付", kind: "warning" },
  paid: { label: "已支付", kind: "info" },
  shipped: { label: "已发货", kind: "success" },
  completed: { label: "已完成", kind: "success" },
  cancelled: { label: "已取消", kind: "danger" },
};

const ORDER_STATUS_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  pending_pay: Clock,
  paid: Wallet,
  shipped: Truck,
  completed: CheckCircle2,
  cancelled: XCircle,
};

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);

  const loadData = useCallback(async () => {
    try {
      const [statsRes, ordersRes] = await Promise.all([
        fetch("/api/stats"),
        fetch("/api/orders?pageSize=5"),
      ]);
      if (!statsRes.ok) throw new Error(`统计数据请求失败 (${statsRes.status})`);
      if (!ordersRes.ok) throw new Error(`订单数据请求失败 (${ordersRes.status})`);
      const statsJson = await statsRes.json();
      const ordersJson = await ordersRes.json();
      if (statsJson.success) setStats(statsJson.data);
      else toast.error(statsJson.error || "获取统计数据失败");
      if (ordersJson.success) setOrders(ordersJson.data.items);
      else toast.error(ordersJson.error || "获取订单数据失败");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "数据加载失败，请稍后重试");
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!stats) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-sm text-slate-400">
        加载中…
      </div>
    );
  }

  const maxAmount = Math.max(1, ...stats.trend.map((t) => t.amount));

  return (
    <div className="space-y-4">
      <PageHeader
        title="数据概览"
        description="今日关键指标一目了然，辅助运营决策"
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiCard
          icon={TrendingUp}
          label="累计营收"
          value={`¥${stats.totalRevenue.toLocaleString()}`}
          tone="primary"
        />
        <KpiCard
          icon={Receipt}
          label="订单总数"
          value={stats.orderCount}
          tone="info"
        />
        <KpiCard
          icon={Package}
          label="在售商品"
          value={`${stats.activeProductCount} / ${stats.productCount}`}
          tone="success"
        />
        <KpiCard
          icon={AlertTriangle}
          label="库存预警"
          value={`${stats.lowStockCount + stats.outOfStockCount}`}
          tone={stats.lowStockCount + stats.outOfStockCount > 0 ? "warning" : "neutral"}
          hint={`${stats.lowStockCount} 项低库存 · ${stats.outOfStockCount} 项缺货`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Section
          title="近 7 日营收"
          description="营收 + 订单数趋势"
          className="lg:col-span-2"
        >
          <div className="space-y-3">
            <div className="flex h-44 items-end gap-2">
              {stats.trend.map((t) => {
                const h = Math.max(4, (t.amount / maxAmount) * 100);
                return (
                  <div key={t.date} className="group flex flex-1 flex-col items-center gap-1">
                    <div className="relative w-full">
                      <div
                        className="mx-auto w-full max-w-[36px] rounded-t bg-indigo-500/80 transition-all group-hover:bg-indigo-600"
                        style={{ height: `${h * 1.5}px` }}
                      />
                      <div className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-1.5 py-0.5 text-[11px] text-white group-hover:block">
                        ¥{t.amount.toLocaleString()}
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-500">{t.date}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </Section>

        <Section title="订单状态分布" description={`共 ${stats.orderCount} 单`}>
          <div className="space-y-2.5">
            {Object.entries(ORDER_STATUS_LABEL).map(([key, { label }]) => {
              const count = stats.orderStatusGroups[key] || 0;
              const pct = stats.orderCount === 0 ? 0 : (count / stats.orderCount) * 100;
              const barColor: Record<string, string> = {
                pending_pay: "bg-amber-500",
                paid: "bg-sky-500",
                shipped: "bg-emerald-500",
                completed: "bg-emerald-600",
                cancelled: "bg-rose-500",
              };
              return (
                <div key={key}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-slate-600">{label}</span>
                    <span className="tabular-nums text-slate-900">{count}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full ${barColor[key]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Section>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Section title="快捷入口" description="快速进入常用模块">
          <div className="grid grid-cols-2 gap-2">
            <QuickLink href="/categories" icon={FolderTree} label="类目管理" count={stats.categoryCount} />
            <QuickLink href="/brands" icon={Tag} label="品牌管理" count={stats.brandCount} />
            <QuickLink href="/specs" icon={Layers} label="规格管理" count={stats.specCount} />
            <QuickLink href="/orders" icon={Receipt} label="订单管理" count={stats.orderCount} />
          </div>
        </Section>

        <Section title="热销商品 TOP 5" description="按累计销量排序" className="lg:col-span-2">
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">商品</th>
                  <th className="px-3 py-2 text-right">销量</th>
                  <th className="px-3 py-2 text-right">库存</th>
                </tr>
              </thead>
              <tbody>
                {stats.topProducts.map((p, i) => (
                  <tr key={p.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-3 py-2 text-xs text-slate-400">{i + 1}</td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.cover}
                          alt={p.name}
                          className="h-7 w-7 rounded border border-slate-200 object-cover"
                        />
                        <span className="text-slate-700">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-slate-900">{p.sales}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-slate-500">{p.stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div>

      <Section title="最新订单" description="最近 5 条订单">
        {orders.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-400">暂无订单</div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2 text-left">订单号</th>
                  <th className="px-4 py-2 text-left">客户</th>
                  <th className="px-4 py-2 text-right">金额</th>
                  <th className="px-4 py-2 text-left">状态</th>
                  <th className="px-4 py-2 text-left">时间</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => {
                  const s = ORDER_STATUS_LABEL[o.status] || { label: o.status, kind: "neutral" as const };
                  const Icon = ORDER_STATUS_ICON[o.status] || Receipt;
                  return (
                    <tr key={o.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                      <td className="px-4 py-2 font-mono text-xs text-slate-700">{o.orderNo}</td>
                      <td className="px-4 py-2 text-slate-700">{o.customer}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-slate-900">
                        ¥{o.totalAmount.toLocaleString()}
                      </td>
                      <td className="px-4 py-2">
                        <StatusBadge tone={s.kind}>
                          <Icon className="mr-1 inline h-3 w-3" />
                          {s.label}
                        </StatusBadge>
                      </td>
                      <td className="px-4 py-2 text-xs text-slate-500">
                        {new Date(o.createdAt).toLocaleString("zh-CN", { hour12: false })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  tone,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  tone: "primary" | "info" | "success" | "warning" | "neutral";
  hint?: string;
}) {
  const toneClass = {
    primary: "text-indigo-700 bg-indigo-50",
    info: "text-sky-700 bg-sky-50",
    success: "text-emerald-700 bg-emerald-50",
    warning: "text-amber-700 bg-amber-50",
    neutral: "text-slate-600 bg-slate-100",
  }[tone];
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-3.5">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-wider text-slate-500">{label}</div>
        <div className={`flex h-7 w-7 items-center justify-center rounded-md ${toneClass}`}>
          <Icon className="h-3.5 w-3.5" />
        </div>
      </div>
      <div className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">{value}</div>
      {hint && <div className="mt-1 text-[11px] text-slate-400">{hint}</div>}
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
  count,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  count: number;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2.5 transition-colors hover:border-indigo-200 hover:bg-indigo-50/50"
    >
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-100 text-slate-600 group-hover:bg-indigo-100 group-hover:text-indigo-600">
          <Icon className="h-3.5 w-3.5" />
        </div>
        <span className="text-sm text-slate-700 group-hover:text-slate-900">{label}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-xs tabular-nums text-slate-400">{count}</span>
        <ArrowUpRight className="h-3 w-3 text-slate-300 group-hover:text-indigo-500" />
      </div>
    </Link>
  );
}
