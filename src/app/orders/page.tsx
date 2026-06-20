"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Search,
  RefreshCw,
  Eye,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  X,
  Truck,
  Check,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";
import {
  STATUS_META,
  type Order,
  type OrderStatus,
} from "@/lib/mock-db";

type ListResp = {
  items: Order[];
  total: number;
  page: number;
  pageSize: number;
};

const FLOW: Record<OrderStatus, Array<{ to: OrderStatus; label: string; icon: React.ReactNode; tone: "info" | "success" | "danger" }>> = {
  pending_pay: [
    { to: "paid", label: "标记已支付", icon: <Check className="h-3.5 w-3.5" />, tone: "info" },
    { to: "cancelled", label: "取消订单", icon: <XCircle className="h-3.5 w-3.5" />, tone: "danger" },
  ],
  paid: [
    { to: "shipped", label: "发货", icon: <Truck className="h-3.5 w-3.5" />, tone: "info" },
    { to: "cancelled", label: "取消订单", icon: <XCircle className="h-3.5 w-3.5" />, tone: "danger" },
  ],
  shipped: [
    { to: "completed", label: "确认完成", icon: <Check className="h-3.5 w-3.5" />, tone: "success" },
  ],
  completed: [],
  cancelled: [],
};

export default function OrdersPage() {
  const [keyword, setKeyword] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  const [data, setData] = React.useState<ListResp>({ items: [], total: 0, page: 1, pageSize: 10 });
  const [loading, setLoading] = React.useState(true);

  const [viewing, setViewing] = React.useState<Order | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (keyword) params.set("keyword", keyword);
      if (status) params.set("status", status);
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      params.set("page", String(page));
      params.set("pageSize", String(pageSize));
      const res = await fetch(`/api/orders?${params}`);
      if (!res.ok) throw new Error(`请求失败 (${res.status})`);
      const json = await res.json();
      if (json.success) setData(json.data);
      else toast.error(json.error || "加载订单失败");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "加载订单失败");
    } finally {
      setLoading(false);
    }
  }, [keyword, status, startDate, endDate, page, pageSize]);

  React.useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const reset = () => {
    setKeyword("");
    setStatus("");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(data.total / pageSize));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">订单管理</h1>
          <p className="mt-1 text-sm text-slate-500">查看、处理与跟踪所有客户订单</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                value={keyword}
                onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
                placeholder="订单号 / 客户 / 手机"
                className="h-9 w-64 pl-9"
              />
            </div>
            <Select value={status || "all"} onValueChange={(v) => { setStatus(v === "all" ? "" : v); setPage(1); }}>
              <SelectTrigger className="h-9 w-32">
                <SelectValue placeholder="状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                {(Object.keys(STATUS_META.order) as Array<keyof typeof STATUS_META.order>).map((k) => (
                  <SelectItem key={k} value={k}>
                    {STATUS_META.order[k].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-1.5">
              <Input
                type="date"
                value={startDate}
                onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
                className="h-9 w-36"
              />
              <span className="text-slate-300">~</span>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
                className="h-9 w-36"
              />
            </div>
            <Button variant="outline" size="sm" onClick={reset} className="h-9">
              <X className="mr-1.5 h-3.5 w-3.5" />
              重置
            </Button>
            <Button variant="outline" size="sm" onClick={load} className="h-9">
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              刷新
            </Button>
            <div className="ml-auto text-xs text-slate-500">
              共 {data.total} 笔订单
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3 font-medium">订单号</th>
                  <th className="px-3 py-3 font-medium">客户</th>
                  <th className="px-3 py-3 font-medium">商品</th>
                  <th className="px-3 py-3 font-medium text-right">金额</th>
                  <th className="px-3 py-3 font-medium">状态</th>
                  <th className="px-3 py-3 font-medium">下单时间</th>
                  <th className="px-5 py-3 font-medium text-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-slate-100">
                      <td colSpan={7} className="px-5 py-4">
                        <div className="h-10 animate-pulse rounded bg-slate-50" />
                      </td>
                    </tr>
                  ))
                ) : data.items.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <EmptyState />
                    </td>
                  </tr>
                ) : (
                  data.items.map((o) => (
                    <tr key={o.id} className="border-b border-slate-100 transition-colors hover:bg-slate-50/60">
                      <td className="px-5 py-3 font-mono text-xs text-slate-700">{o.orderNo}</td>
                      <td className="px-3 py-3">
                        <div className="font-medium text-slate-900">{o.customer}</div>
                        <div className="text-[11px] text-slate-400">{o.phone}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="line-clamp-1 max-w-xs text-slate-600">
                          {o.items.map((i) => i.productName).join("、")}
                        </div>
                        <div className="text-[11px] text-slate-400">共 {o.items.length} 件</div>
                      </td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums text-slate-900">
                        ¥{o.totalAmount.toLocaleString()}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge tone={STATUS_META.order[o.status].tone}>
                          {STATUS_META.order[o.status].label}
                        </StatusBadge>
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-500 tabular-nums">
                        {new Date(o.createdAt).toLocaleString("zh-CN", { hour12: false }).slice(0, 16)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-500 hover:text-indigo-600"
                            onClick={() => setViewing(o)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {data.total > 0 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 sm:flex-row">
              <div className="text-xs text-slate-500">
                第 {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, data.total)} 条 / 共 {data.total} 条
              </div>
              <div className="flex items-center gap-3">
                <Select value={String(pageSize)} onValueChange={(v) => { setPageSize(Number(v)); setPage(1); }}>
                  <SelectTrigger className="h-8 w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[10, 20, 50].map((n) => (
                      <SelectItem key={n} value={String(n)}>
                        {n} / 页
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </Button>
                  <span className="px-2 text-xs tabular-nums text-slate-600">
                    {page} / {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <OrderDetailDialog order={viewing} onClose={() => setViewing(null)} onChanged={load} />
    </div>
  );
}

function OrderDetailDialog({
  order,
  onClose,
  onChanged,
}: {
  order: Order | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [remark, setRemark] = React.useState("");
  const [submitting, setSubmitting] = React.useState<OrderStatus | null>(null);

  React.useEffect(() => {
    if (order) setRemark(order.remark || "");
  }, [order]);

  if (!order) return null;

  const flow = FLOW[order.status];

  const transition = async (to: OrderStatus) => {
    setSubmitting(to);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: to, remark }),
      });
      if (!res.ok) throw new Error(`请求失败 (${res.status})`);
      const json = await res.json();
      if (json.success) {
        toast.success(`订单状态已更新为「${STATUS_META.order[to].label}」`);
        onChanged();
        onClose();
      } else {
        toast.error(json.error || "操作失败");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "操作失败");
    } finally {
      setSubmitting(null);
    }
  };

  const saveRemark = async () => {
    setSubmitting(order.status);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ remark }),
      });
      if (!res.ok) throw new Error(`请求失败 (${res.status})`);
      const json = await res.json();
      if (json.success) {
        toast.success("备注已保存");
      } else {
        toast.error(json.error || "保存失败");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <Dialog open={!!order} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>订单详情</DialogTitle>
          <DialogDescription className="font-mono text-xs">{order.orderNo}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 p-4">
            <div className="flex-1 min-w-[200px]">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">订单状态</div>
              <div className="mt-1.5 flex items-center gap-2">
                <StatusBadge tone={STATUS_META.order[order.status].tone}>
                  {STATUS_META.order[order.status].label}
                </StatusBadge>
                <span className="text-xs text-slate-500">
                  下单于 {new Date(order.createdAt).toLocaleString("zh-CN", { hour12: false })}
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">订单金额</div>
              <div className="mt-1 text-xl font-semibold tabular-nums text-slate-900">
                ¥{order.totalAmount.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500">客户信息</div>
              <div className="mt-1.5 space-y-1 text-sm">
                <div className="font-medium text-slate-900">{order.customer}</div>
                <div className="text-slate-500">{order.phone}</div>
                <div className="text-slate-500">{order.address}</div>
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500">支付信息</div>
              <div className="mt-1.5 space-y-1 text-sm">
                <div>
                  <span className="text-slate-500">支付时间：</span>
                  <span className="text-slate-900">
                    {order.paidAt
                      ? new Date(order.paidAt).toLocaleString("zh-CN", { hour12: false })
                      : "未支付"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">支付方式：</span>
                  <span className="text-slate-900">在线支付</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-500">商品明细</div>
            <div className="mt-2 overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="px-3 py-2 font-medium">商品</th>
                    <th className="px-3 py-2 font-medium">SKU</th>
                    <th className="px-3 py-2 font-medium text-right">单价</th>
                    <th className="px-3 py-2 font-medium text-right">数量</th>
                    <th className="px-3 py-2 font-medium text-right">小计</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((it, i) => (
                    <tr key={i} className="border-t border-slate-100">
                      <td className="px-3 py-2 text-slate-900">{it.productName}</td>
                      <td className="px-3 py-2 font-mono text-[11px] text-slate-500">{it.sku}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-slate-700">
                        ¥{it.price.toLocaleString()}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums text-slate-700">
                        {it.quantity}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold tabular-nums text-slate-900">
                        ¥{(it.price * it.quantity).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-500">订单备注</div>
            <Textarea
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="可填写订单备注或物流信息"
              rows={2}
              className="mt-1.5"
            />
          </div>

          {flow.length > 0 && (
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500">订单操作</div>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={saveRemark}
                  disabled={submitting !== null}
                >
                  保存备注
                </Button>
                {flow.map((f) => (
                  <Button
                    key={f.to}
                    size="sm"
                    onClick={() => transition(f.to)}
                    disabled={submitting !== null}
                    className={cn({
                      "bg-indigo-600 hover:bg-indigo-700": f.tone === "info",
                      "bg-emerald-600 hover:bg-emerald-700": f.tone === "success",
                      "bg-rose-600 hover:bg-rose-700": f.tone === "danger",
                    })}
                  >
                    {f.icon}
                    <span className="ml-1.5">{f.label}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}
          {flow.length === 0 && (
            <div className="rounded-md bg-slate-50 px-4 py-3 text-sm text-slate-500">
              当前订单状态为「{STATUS_META.order[order.status].label}」，无可执行操作
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <ShoppingCart className="h-5 w-5" />
      </div>
      <div className="mt-3 text-sm font-medium text-slate-900">暂无符合条件的订单</div>
      <div className="mt-1 text-xs text-slate-500">尝试调整筛选条件</div>
    </div>
  );
}
