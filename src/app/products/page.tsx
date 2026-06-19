"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  Package,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";
import {
  STATUS_META,
  type Category,
  type Product,
  type ProductStatus,
} from "@/lib/mock-db";

type ProductRow = Product & { categoryName: string };

type ListResp = {
  items: ProductRow[];
  total: number;
  page: number;
  pageSize: number;
};

export default function ProductsPage() {
  const [keyword, setKeyword] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [minPrice, setMinPrice] = React.useState("");
  const [maxPrice, setMaxPrice] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  const [data, setData] = React.useState<ListResp>({ items: [], total: 0, page: 1, pageSize: 10 });
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [editing, setEditing] = React.useState<ProductRow | null>(null);
  const [viewing, setViewing] = React.useState<ProductRow | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const loadCategories = React.useCallback(async () => {
    const res = await fetch("/api/categories");
    const json = await res.json();
    if (json.success) setCategories(json.data.filter((c: Category) => c.status === "active"));
  }, []);

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (keyword) params.set("keyword", keyword);
    if (categoryId) params.set("categoryId", categoryId);
    if (status) params.set("status", status);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    params.set("page", String(page));
    params.set("pageSize", String(pageSize));
    const res = await fetch(`/api/products?${params}`);
    const json = await res.json();
    if (json.success) setData(json.data);
    setLoading(false);
  }, [keyword, categoryId, status, minPrice, maxPrice, page, pageSize]);

  React.useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  React.useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const reset = () => {
    setKeyword("");
    setCategoryId("");
    setStatus("");
    setMinPrice("");
    setMaxPrice("");
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(data.total / pageSize));

  const handleDelete = async (p: ProductRow) => {
    if (!confirm(`确定删除商品「${p.name}」？`)) return;
    const res = await fetch(`/api/products/${p.id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.success) {
      toast.success("已删除");
      load();
    } else {
      toast.error(json.error || "删除失败");
    }
  };

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (p: ProductRow) => {
    setEditing(p);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">商品管理</h1>
          <p className="mt-1 text-sm text-slate-500">管理商品信息、上下架状态及库存</p>
        </div>
        <Button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-700">
          <Plus className="mr-1.5 h-4 w-4" />
          新建商品
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setPage(1);
                }}
                placeholder="商品名称 / SKU"
                className="h-9 w-64 pl-9"
              />
            </div>
            <Select value={categoryId || "all"} onValueChange={(v) => { setCategoryId(v === "all" ? "" : v); setPage(1); }}>
              <SelectTrigger className="h-9 w-40">
                <SelectValue placeholder="类目" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类目</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={status || "all"} onValueChange={(v) => { setStatus(v === "all" ? "" : v); setPage(1); }}>
              <SelectTrigger className="h-9 w-32">
                <SelectValue placeholder="状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="on_sale">在售</SelectItem>
                <SelectItem value="off_shelf">下架</SelectItem>
                <SelectItem value="out_of_stock">缺货</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-1.5">
              <Input
                type="number"
                value={minPrice}
                onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
                placeholder="最低价"
                className="h-9 w-24"
              />
              <span className="text-slate-300">~</span>
              <Input
                type="number"
                value={maxPrice}
                onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
                placeholder="最高价"
                className="h-9 w-24"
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
              共 {data.total} 个商品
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
                  <th className="px-5 py-3 font-medium">商品</th>
                  <th className="px-3 py-3 font-medium">类目</th>
                  <th className="px-3 py-3 font-medium text-right">价格</th>
                  <th className="px-3 py-3 font-medium text-right">库存</th>
                  <th className="px-3 py-3 font-medium text-right">销量</th>
                  <th className="px-3 py-3 font-medium">状态</th>
                  <th className="px-3 py-3 font-medium">更新时间</th>
                  <th className="px-5 py-3 font-medium text-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-slate-100">
                      <td colSpan={8} className="px-5 py-4">
                        <div className="h-10 animate-pulse rounded bg-slate-50" />
                      </td>
                    </tr>
                  ))
                ) : data.items.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <EmptyState onCreate={openCreate} />
                    </td>
                  </tr>
                ) : (
                  data.items.map((p) => (
                    <tr key={p.id} className="border-b border-slate-100 transition-colors hover:bg-slate-50/60">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.cover}
                            alt={p.name}
                            className="h-10 w-10 rounded object-cover ring-1 ring-slate-200"
                          />
                          <div>
                            <div className="font-medium text-slate-900">{p.name}</div>
                            <div className="font-mono text-[11px] text-slate-400">{p.sku}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-slate-600">{p.categoryName}</td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums text-slate-900">
                        ¥{p.price.toLocaleString()}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums">
                        <span
                          className={cn("font-medium", {
                            "text-rose-600": p.stock === 0,
                            "text-amber-600": p.stock > 0 && p.stock < 30,
                            "text-slate-700": p.stock >= 30,
                          })}
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-slate-600">{p.sales}</td>
                      <td className="px-3 py-3">
                        <StatusBadge tone={STATUS_META.product[p.status as ProductStatus].tone}>
                          {STATUS_META.product[p.status as ProductStatus].label}
                        </StatusBadge>
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-500">
                        {new Date(p.updatedAt).toLocaleString("zh-CN", { hour12: false }).slice(0, 16)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-500 hover:text-indigo-600"
                            onClick={() => setViewing(p)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-500 hover:text-indigo-600"
                            onClick={() => openEdit(p)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-500 hover:text-rose-600"
                            onClick={() => handleDelete(p)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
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

      <ProductDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
        categories={categories}
        onSaved={() => {
          setDialogOpen(false);
          load();
        }}
      />

      <ProductDetailDialog product={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}

function ProductDialog({
  open,
  onOpenChange,
  editing,
  categories,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editing: ProductRow | null;
  categories: Category[];
  onSaved: () => void;
}) {
  const [name, setName] = React.useState("");
  const [sku, setSku] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [price, setPrice] = React.useState(0);
  const [stock, setStock] = React.useState(0);
  const [status, setStatus] = React.useState<ProductStatus>("on_sale");
  const [cover, setCover] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setName(editing?.name || "");
      setSku(editing?.sku || "");
      setCategoryId(editing?.categoryId || "");
      setPrice(editing?.price ?? 0);
      setStock(editing?.stock ?? 0);
      setStatus((editing?.status as ProductStatus) || "on_sale");
      setCover(editing?.cover || "");
      setDescription(editing?.description || "");
    }
  }, [open, editing]);

  const submit = async () => {
    if (!name.trim()) {
      toast.error("请输入商品名称");
      return;
    }
    if (!categoryId) {
      toast.error("请选择类目");
      return;
    }
    if (price < 0) {
      toast.error("价格不能为负数");
      return;
    }
    setSubmitting(true);
    const payload = {
      name: name.trim(),
      sku: sku.trim() || undefined,
      categoryId,
      price: Number(price),
      stock: Number(stock),
      status,
      cover: cover.trim() || undefined,
      description: description.trim(),
    };
    const url = editing ? `/api/products/${editing.id}` : "/api/products";
    const method = editing ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    setSubmitting(false);
    if (json.success) {
      toast.success(editing ? "已保存" : "已创建");
      onSaved();
    } else {
      toast.error(json.error || "操作失败");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{editing ? "编辑商品" : "新建商品"}</DialogTitle>
          <DialogDescription>
            {editing ? "修改商品信息" : "创建一个新的商品"}
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-2">
          <div className="col-span-2 space-y-1.5">
            <Label htmlFor="pname">商品名称 *</Label>
            <Input
              id="pname"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="商品名称"
              maxLength={80}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="psku">SKU</Label>
            <Input
              id="psku"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="留空将自动生成"
            />
          </div>
          <div className="space-y-1.5">
            <Label>类目 *</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
                <SelectValue placeholder="选择类目" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pprice">价格 (¥)</Label>
            <Input
              id="pprice"
              type="number"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              min={0}
              step="0.01"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pstock">库存</Label>
            <Input
              id="pstock"
              type="number"
              value={stock}
              onChange={(e) => setStock(Number(e.target.value))}
              min={0}
            />
          </div>
          <div className="col-span-2 space-y-1.5">
            <Label htmlFor="pcover">封面图 URL</Label>
            <Input
              id="pcover"
              value={cover}
              onChange={(e) => setCover(e.target.value)}
              placeholder="https://...  留空将使用默认图片"
            />
          </div>
          <div className="col-span-2 space-y-1.5">
            <Label>状态</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as ProductStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="on_sale">在售</SelectItem>
                <SelectItem value="off_shelf">下架</SelectItem>
                <SelectItem value="out_of_stock">缺货</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="col-span-2 space-y-1.5">
            <Label htmlFor="pdesc">商品描述</Label>
            <Textarea
              id="pdesc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="商品卖点、规格等"
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            取消
          </Button>
          <Button onClick={submit} disabled={submitting} className="bg-indigo-600 hover:bg-indigo-700">
            {submitting ? "保存中..." : "保存"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ProductDetailDialog({
  product,
  onClose,
}: {
  product: ProductRow | null;
  onClose: () => void;
}) {
  if (!product) return null;
  return (
    <Dialog open={!!product} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>商品详情</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.cover}
              alt={product.name}
              className="h-24 w-24 rounded-md object-cover ring-1 ring-slate-200"
            />
            <div className="flex-1 space-y-1.5">
              <div className="text-base font-semibold text-slate-900">{product.name}</div>
              <div className="font-mono text-xs text-slate-500">{product.sku}</div>
              <div className="flex items-center gap-2">
                <StatusBadge tone={STATUS_META.product[product.status as ProductStatus].tone}>
                  {STATUS_META.product[product.status as ProductStatus].label}
                </StatusBadge>
                <span className="text-xs text-slate-500">{product.categoryName}</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 rounded-lg bg-slate-50 p-4">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500">价格</div>
              <div className="mt-1 text-base font-semibold tabular-nums text-slate-900">
                ¥{product.price.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500">库存</div>
              <div className="mt-1 text-base font-semibold tabular-nums text-slate-900">
                {product.stock}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500">销量</div>
              <div className="mt-1 text-base font-semibold tabular-nums text-slate-900">
                {product.sales}
              </div>
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-500">商品描述</div>
            <p className="mt-1.5 text-sm text-slate-700">
              {product.description || "暂无描述"}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 text-xs text-slate-500">
            <div>
              <span className="text-slate-400">创建时间：</span>
              {new Date(product.createdAt).toLocaleString("zh-CN", { hour12: false })}
            </div>
            <div>
              <span className="text-slate-400">更新时间：</span>
              {new Date(product.updatedAt).toLocaleString("zh-CN", { hour12: false })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Package className="h-5 w-5" />
      </div>
      <div className="mt-3 text-sm font-medium text-slate-900">暂无符合条件的商品</div>
      <div className="mt-1 text-xs text-slate-500">尝试调整筛选条件或创建一个新商品</div>
      <Button onClick={onCreate} size="sm" className="mt-4 bg-indigo-600 hover:bg-indigo-700">
        <Plus className="mr-1.5 h-3.5 w-3.5" />
        新建商品
      </Button>
    </div>
  );
}
