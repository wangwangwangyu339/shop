"use client";
import { useEffect, useMemo, useState, useCallback } from "react";

import {
    Search,
    Plus,
    Pencil,
    Trash2,
    Package,
    Eye,
    X,
    ChevronDown,
    Tag,
    Layers,
    AlertTriangle,
    Maximize2,
} from "lucide-react";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/status-badge";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Section } from "@/components/section";

interface Category {
    id: string;
    name: string;
    parentId: string | null;
    status: "active" | "disabled";
}

interface Brand {
    id: string;
    name: string;
    status: "active" | "disabled";
}

interface Spec {
    id: string;
    name: string;
    values: string[];
    status: "active" | "disabled";
}

interface ProductSpec {
    specId: string;
    name: string;
    values: string[];
}

interface Product {
    id: string;
    name: string;
    sku: string;
    categoryId: string;
    categoryName?: string;
    brandId: string | null;
    brandName?: string;
    specs: ProductSpec[];
    price: number;
    stock: number;
    sales: number;
    status: "on_sale" | "off_shelf" | "out_of_stock";
    cover: string;
    description: string;
    createdAt: string;
    updatedAt: string;
}

const STATUS_OPTIONS = [{
    value: "",
    label: "全部状态"
}, {
    value: "on_sale",
    label: "在售"
}, {
    value: "off_shelf",
    label: "下架"
}, {
    value: "out_of_stock",
    label: "缺货"
}];

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export default function ProductsPage() {
    const [list, setList] = useState<Product[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [keyword, setKeyword] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [brandId, setBrandId] = useState("");
    const [status, setStatus] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [categories, setCategories] = useState<Category[]>([]);
    const [brands, setBrands] = useState<Brand[]>([]);
    const [specs, setSpecs] = useState<Spec[]>([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Product | null>(null);
    const [viewing, setViewing] = useState<Product | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
    const [preview, setPreview] = useState<{ url: string; name: string } | null>(null);

    // ESC 关闭预览
    useEffect(() => {
        if (!preview) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setPreview(null);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [preview]);

    const loadDeps = useCallback(async () => {
        const [a, b, c] = await Promise.all([
            fetch("/api/categories").then(r => r.json()),
            fetch("/api/brands").then(r => r.json()),
            fetch("/api/specs").then(r => r.json())
        ]);

        if (a.success)
            setCategories(a.data);

        if (b.success)
            setBrands(b.data);

        if (c.success)
            setSpecs(c.data);
    }, []);

    useEffect(() => {
        loadDeps();
    }, [loadDeps]);

    const load = useCallback(async () => {
        setLoading(true);
        const params = new URLSearchParams();

        if (keyword)
            params.set("keyword", keyword);

        if (categoryId)
            params.set("categoryId", categoryId);

        if (brandId)
            params.set("brandId", brandId);

        if (status)
            params.set("status", status);

        if (minPrice)
            params.set("minPrice", minPrice);

        if (maxPrice)
            params.set("maxPrice", maxPrice);

        params.set("page", String(page));
        params.set("pageSize", String(pageSize));
        const res = await fetch(`/api/products?${params}`);
        const json = await res.json();

        if (json.success) {
            setList(json.data.items);
            setTotal(json.data.total);
        }

        setLoading(false);
    }, [keyword, categoryId, brandId, status, minPrice, maxPrice, page, pageSize]);

    useEffect(() => {
        load();
    }, [load]);

    const onReset = () => {
        setKeyword("");
        setCategoryId("");
        setBrandId("");
        setStatus("");
        setMinPrice("");
        setMaxPrice("");
        setPage(1);
    };

    const onCreate = () => {
        setEditing(null);
        setDialogOpen(true);
    };

    const onEdit = (p: Product) => {
        setEditing(p);
        setDialogOpen(true);
    };

    const onDelete = async () => {
        if (!deleteTarget)
            return;

        const res = await fetch(`/api/products/${deleteTarget.id}`, {
            method: "DELETE"
        });

        const json = await res.json();

        if (json.success) {
            toast.success("商品已删除");
            setDeleteTarget(null);
            load();
        } else {
            toast.error(json.error || "删除失败");
        }
    };

    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    return (
        <div className="space-y-4">
            <PageHeader
                title="商品管理"
                description="管理在售商品的类目归属、品牌关联、规格、库存与上下架"
                action={<Button onClick={onCreate}>
                    <Plus className="mr-1.5 h-4 w-4" />新建商品
                              </Button>} />
            <Section title="筛选条件" description="支持名称/SKU/类目/品牌/状态/价格区间多条件组合">
                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative w-[260px]">
                        <Search
                            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <Input
                            value={keyword}
                            onChange={e => {
                                setKeyword(e.target.value);
                                setPage(1);
                            }}
                            placeholder="名称 / SKU"
                            className="pl-9" />
                    </div>
                    <Select
                        value={categoryId}
                        onChange={v => {
                            setCategoryId(v);
                            setPage(1);
                        }}
                        placeholder="全部分类（3 级）"
                        options={categories.filter(c => c.status === "active").map(c => ({
                            value: c.id,
                            label: buildCategoryPath(c.id, categories)
                        }))}
                        className="w-[220px]" />
                    <Select
                        value={brandId}
                        onChange={v => {
                            setBrandId(v);
                            setPage(1);
                        }}
                        placeholder="全部品牌"
                        options={brands.filter(b => b.status === "active").map(b => ({
                            value: b.id,
                            label: b.name
                        }))}
                        className="w-[160px]" />
                    <Select
                        value={status}
                        onChange={v => {
                            setStatus(v);
                            setPage(1);
                        }}
                        placeholder="全部状态"
                        options={STATUS_OPTIONS.map(o => ({
                            value: o.value,
                            label: o.label
                        }))}
                        className="w-[140px]" />
                    <div className="flex items-center gap-1.5">
                        <Input
                            type="number"
                            value={minPrice}
                            onChange={e => {
                                setMinPrice(e.target.value);
                                setPage(1);
                            }}
                            placeholder="¥ 最低"
                            className="w-[100px]" />
                        <span className="text-slate-400">-</span>
                        <Input
                            type="number"
                            value={maxPrice}
                            onChange={e => {
                                setMaxPrice(e.target.value);
                                setPage(1);
                            }}
                            placeholder="¥ 最高"
                            className="w-[100px]" />
                    </div>
                    <Button variant="outline" onClick={onReset}>重置
                                  </Button>
                </div>
            </Section>
            <Section
                title="商品列表"
                description={`共 ${total} 个商品 · 当前第 ${page} / ${totalPages} 页`}
                right={loading ? <span className="text-xs text-slate-400">加载中…</span> : null}>
                {list.length === 0 && !loading ? <EmptyState
                    icon={Package}
                    title="还没有商品"
                    description="添加第一个商品，开始填充店铺"
                    action={<Button onClick={onCreate}>
                        <Plus className="mr-1.5 h-4 w-4" />新建商品
                                      </Button>} /> : <>
                    <div className="overflow-hidden rounded-lg border border-slate-200">
                        <table className="w-full text-sm">
                            <thead
                                className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 text-left">商品</th>
                                    <th className="px-4 py-3 text-left">分类</th>
                                    <th className="px-4 py-3 text-left">品牌</th>
                                    <th className="px-4 py-3 text-left">规格</th>
                                    <th className="px-4 py-3 text-right">价格</th>
                                    <th className="px-4 py-3 text-right">库存</th>
                                    <th className="px-4 py-3 text-right">销量</th>
                                    <th className="px-4 py-3 text-left">状态</th>
                                    <th className="px-4 py-3 text-right">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {list.map(p => {
                                    const stockWarn = p.stock === 0 ? "danger" : p.stock < 30 ? "warning" : "ok";

                                    return (
                                        <tr
                                            key={p.id}
                                            className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => setPreview({ url: p.cover, name: p.name })}
                                                        className="group relative shrink-0 cursor-zoom-in rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                        title="点击预览">
                                                        {}
                                                        <img
                                                            src={p.cover}
                                                            alt={p.name}
                                                            className="h-10 w-10 rounded-md border border-slate-200 object-cover transition group-hover:brightness-90" />
                                                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-md bg-slate-900/0 opacity-0 transition group-hover:bg-slate-900/30 group-hover:opacity-100">
                                                            <Maximize2 className="h-4 w-4 text-white drop-shadow" />
                                                        </span>
                                                    </button>
                                                    <div>
                                                        <div className="font-medium text-slate-900">{p.name}</div>
                                                        <div className="text-xs text-slate-400">{p.sku}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">{p.categoryName || "-"}</td>
                                            <td className="px-4 py-3">
                                                {p.brandId ? <span
                                                    className="inline-flex items-center rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700">
                                                    <Tag className="mr-1 h-3 w-3 text-slate-400" />
                                                    {p.brandName || "-"}
                                                </span> : <span className="text-xs text-slate-400">未关联</span>}
                                            </td>
                                            <td className="px-4 py-3">
                                                {p.specs.length === 0 ? <span className="text-xs text-slate-400">—</span> : <div className="flex flex-col gap-0.5">
                                                    {p.specs.slice(0, 2).map(s => <div key={s.specId} className="text-xs text-slate-600">
                                                        <span className="text-slate-400">{s.name}：</span>
                                                        {s.values.slice(0, 3).join(" / ")}
                                                        {s.values.length > 3 && " …"}
                                                    </div>)}
                                                    {p.specs.length > 2 && <div className="text-[11px] text-slate-400">+{p.specs.length - 2}个</div>}
                                                </div>}
                                            </td>
                                            <td className="px-4 py-3 text-right tabular-nums text-slate-900">¥{p.price.toFixed(2)}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <span
                                                    className={`tabular-nums ${stockWarn === "danger" ? "text-rose-600" : stockWarn === "warning" ? "text-amber-600" : "text-slate-700"}`}>
                                                    {p.stock}
                                                </span>
                                                {stockWarn === "warning" && <AlertTriangle className="ml-1 inline h-3 w-3 text-amber-500" />}
                                            </td>
                                            <td className="px-4 py-3 text-right tabular-nums text-slate-600">{p.sales}</td>
                                            <td className="px-4 py-3">
                                                <StatusBadge
                                                    tone={p.status === "on_sale" ? "success" : p.status === "off_shelf" ? "neutral" : "danger"}>
                                                    {p.status === "on_sale" ? "在售" : p.status === "off_shelf" ? "下架" : "缺货"}
                                                </StatusBadge>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <button
                                                        onClick={() => setViewing(p)}
                                                        className="rounded px-2 py-1 text-xs text-slate-600 hover:bg-slate-100">
                                                        <Eye className="mr-0.5 inline h-3 w-3" />查看
                                                                                    </button>
                                                    <button
                                                        onClick={() => onEdit(p)}
                                                        className="rounded px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-50">
                                                        <Pencil className="mr-0.5 inline h-3 w-3" />编辑
                                                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteTarget(p)}
                                                        className="rounded px-2 py-1 text-xs text-rose-600 hover:bg-rose-50">
                                                        <Trash2 className="mr-0.5 inline h-3 w-3" />删除
                                                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <Pagination
                        total={total}
                        page={page}
                        pageSize={pageSize}
                        onPageChange={setPage}
                        onPageSizeChange={n => {
                            setPageSize(n);
                            setPage(1);
                        }} />
                </>}
            </Section>
            <ProductDialog
                open={dialogOpen}
                product={editing}
                categories={categories}
                brands={brands}
                specs={specs}
                onClose={() => setDialogOpen(false)}
                onSaved={() => {
                    setDialogOpen(false);
                    load();
                }} />
            <ProductDetailDialog
                product={viewing}
                onClose={() => setViewing(null)}
                onPreview={img => setPreview(img)}
            />
            <ConfirmDialog
                open={!!deleteTarget}
                title="删除商品"
                description={`确定删除「${deleteTarget?.name}」？此操作不可恢复。`}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={onDelete}
                confirmText="删除"
                danger />

            {preview && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 p-6 backdrop-blur-sm animate-in fade-in"
                    onClick={() => setPreview(null)}>
                    <button
                        type="button"
                        onClick={() => setPreview(null)}
                        className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white"
                        aria-label="关闭预览">
                        <X className="h-5 w-5" />
                    </button>
                    <div
                        className="relative max-h-[85vh] max-w-4xl"
                        onClick={e => e.stopPropagation()}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={preview.url}
                            alt={preview.name}
                            className="max-h-[85vh] w-auto rounded-lg object-contain shadow-2xl" />
                        {preview.name && (
                            <div className="absolute -bottom-10 left-0 right-0 truncate text-center text-sm text-white/90">
                                {preview.name}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

function Select(
    {
        value,
        onChange,
        options,
        placeholder,
        className
    }: {
        value: string;
        onChange: (v: string) => void;
        options: {
            value: string;
            label: string;
        }[];
        placeholder: string;
        className?: string;
    }
) {
    return (
        <div className={`group relative ${className || ""}`}>
            <select
                value={value}
                onChange={e => onChange(e.target.value)}
                className="h-9 w-full appearance-none rounded-md border border-slate-200 bg-white pl-3 pr-14 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500">
                <option value="">{placeholder}</option>
                {options.map(o => <option key={o.value} value={o.value}>
                    {o.label}
                </option>)}
            </select>
            {value && <button
                type="button"
                onClick={() => onChange("")}
                aria-label="清空选择"
                className="absolute right-7 top-1/2 hidden h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 group-hover:flex">
                <X className="h-3.5 w-3.5" />
            </button>}
            <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        </div>
    );
}

function Pagination(
    {
        total,
        page,
        pageSize,
        onPageChange,
        onPageSizeChange
    }: {
        total: number;
        page: number;
        pageSize: number;
        onPageChange: (n: number) => void;
        onPageSizeChange: (n: number) => void;
    }
) {
    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    const pages = useMemo(() => {
        const arr: (number | string)[] = [];
        const max = 5;

        if (totalPages <= max + 2) {
            for (let i = 1; i <= totalPages; i++)
                arr.push(i);
        } else {
            arr.push(1);

            if (page > 3)
                arr.push("…");

            const start = Math.max(2, page - 1);
            const end = Math.min(totalPages - 1, page + 1);

            for (let i = start; i <= end; i++)
                arr.push(i);

            if (page < totalPages - 2)
                arr.push("…");

            arr.push(totalPages);
        }

        return arr;
    }, [page, totalPages]);

    return (
        <div
            className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>每页</span>
                <select
                    value={pageSize}
                    onChange={e => onPageSizeChange(Number(e.target.value))}
                    className="h-7 rounded border border-slate-200 bg-white px-2 text-xs">
                    {PAGE_SIZE_OPTIONS.map(n => <option key={n} value={n}>
                        {n}
                    </option>)}
                </select>
                <span>条 · 共 {total}条</span>
            </div>
            <div className="flex items-center gap-1">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(Math.max(1, page - 1))}
                    disabled={page === 1}>上一页
                            </Button>
                {pages.map((p, i) => typeof p === "number" ? <button
                    key={i}
                    onClick={() => onPageChange(p)}
                    className={`h-7 min-w-[28px] rounded px-2 text-xs ${p === page ? "bg-indigo-600 text-white" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}>
                    {p}
                </button> : <span key={i} className="px-1 text-xs text-slate-400">
                    {p}
                </span>)}
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}>下一页
                            </Button>
            </div>
        </div>
    );
}

function buildCategoryPath(id: string, all: Category[]): string {
    const byId = new Map(all.map(c => [c.id, c]));
    const path: string[] = [];
    let cur = byId.get(id);
    let guard = 0;

    while (cur && guard < 5) {
        path.unshift(cur.name);
        cur = cur.parentId ? byId.get(cur.parentId) : undefined;
        guard++;
    }

    return path.join(" / ");
}

function ProductDialog(
    {
        open,
        product,
        categories,
        brands,
        specs,
        onClose,
        onSaved
    }: {
        open: boolean;
        product: Product | null;
        categories: Category[];
        brands: Brand[];
        specs: Spec[];
        onClose: () => void;
        onSaved: () => void;
    }
) {
    const [name, setName] = useState("");
    const [sku, setSku] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [brandId, setBrandId] = useState<string>("");
    const [productSpecs, setProductSpecs] = useState<ProductSpec[]>([]);
    const [price, setPrice] = useState(0);
    const [stock, setStock] = useState(0);
    const [status, setStatus] = useState<Product["status"]>("on_sale");
    const [cover, setCover] = useState("");
    const [description, setDescription] = useState("");
    const [saving, setSaving] = useState(false);
    const isEdit = !!product;

    useEffect(() => {
        if (open) {
            setName(product?.name || "");
            setSku(product?.sku || "");
            setCategoryId(product?.categoryId || "");
            setBrandId(product?.brandId || "");
            setProductSpecs(product?.specs || []);
            setPrice(product?.price ?? 0);
            setStock(product?.stock ?? 0);
            setStatus(product?.status || "on_sale");
            setCover(product?.cover || "");
            setDescription(product?.description || "");
        }
    }, [open, product]);

    const categoryOptions = useMemo(() => {
        return categories.filter(c => c.status === "active").map(c => ({
            value: c.id,
            label: buildCategoryPath(c.id, categories)
        })).sort((a, b) => a.label.localeCompare(b.label));
    }, [categories]);

    const brandOptions = brands.filter(b => b.status === "active").map(b => ({
        value: b.id,
        label: b.name
    }));

    const addSpec = (specId: string) => {
        if (!specId)
            return;

        if (productSpecs.find(s => s.specId === specId)) {
            toast.error("该规格已添加");
            return;
        }

        const tpl = specs.find(s => s.id === specId);

        if (!tpl)
            return;

        setProductSpecs([...productSpecs, {
            specId: tpl.id,
            name: tpl.name,
            values: tpl.values.slice()
        }]);
    };

    const removeSpec = (specId: string) => {
        setProductSpecs(productSpecs.filter(s => s.specId !== specId));
    };

    const toggleSpecValue = (specId: string, value: string) => {
        setProductSpecs(arr => arr.map(s => {
            if (s.specId !== specId)
                return s;

            const has = s.values.includes(value);

            return {
                ...s,
                values: has ? s.values.filter(v => v !== value) : [...s.values, value]
            };
        }));
    };

    const submit = async () => {
        if (!name) {
            toast.error("请填写商品名称");
            return;
        }

        if (!categoryId) {
            toast.error("请选择类目");
            return;
        }

        setSaving(true);
        const url = isEdit ? `/api/products/${product!.id}` : "/api/products";
        const method = isEdit ? "PUT" : "POST";

        const res = await fetch(url, {
            method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name,
                sku: sku || undefined,
                categoryId,
                brandId: brandId || null,
                specs: productSpecs,
                price,
                stock,
                status,
                cover: cover || `https://picsum.photos/seed/${Date.now()}/240/240`,
                description
            })
        });

        const json = await res.json();
        setSaving(false);

        if (json.success) {
            toast.success(isEdit ? "商品已更新" : "商品已创建");
            onSaved();
        } else {
            toast.error(json.error || "操作失败");
        }
    };

    if (!open)
        return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
            <div
                className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-lg bg-white shadow-xl">
                <div
                    className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
                    <h3 className="text-base font-semibold text-slate-900">
                        {isEdit ? "编辑商品" : "新建商品"}
                    </h3>
                    <button
                        onClick={onClose}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100">
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="商品名称" required>
                            <Input value={name} onChange={e => setName(e.target.value)} placeholder="商品名称" />
                        </Field>
                        <Field label="SKU" hint="留空自动生成">
                            <Input
                                value={sku}
                                onChange={e => setSku(e.target.value)}
                                placeholder="如 SKU10001" />
                        </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="所属类目" required hint="支持 3 级类目">
                            <Select
                                value={categoryId}
                                onChange={setCategoryId}
                                placeholder="选择类目（按路径展示）"
                                options={categoryOptions} />
                        </Field>
                        <Field label="品牌">
                            <Select
                                value={brandId}
                                onChange={setBrandId}
                                placeholder="选择品牌（可留空）"
                                options={brandOptions} />
                        </Field>
                    </div>
                    {}
                    <Field label="商品规格" hint="从规格模板中选择并勾选适用值，规格将展示在商品详情">
                        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                            <div className="mb-2 flex items-center gap-2">
                                <Select
                                    value=""
                                    onChange={addSpec}
                                    placeholder="+ 添加规格模板"
                                    options={specs.filter(s => s.status === "active").filter(s => !productSpecs.find(p => p.specId === s.id)).map(s => ({
                                        value: s.id,
                                        label: s.name
                                    }))}
                                    className="w-[200px]" />
                                {specs.length === 0 && <span className="text-xs text-slate-400">请先到「规格管理」创建模板
                                                      </span>}
                            </div>
                            <div className="space-y-2">
                                {productSpecs.length === 0 ? <div
                                    className="rounded border border-dashed border-slate-200 bg-white py-3 text-center text-xs text-slate-400">尚未添加规格
                                                      </div> : productSpecs.map(
                                    s => <div key={s.specId} className="rounded border border-slate-200 bg-white p-2.5">
                                        <div className="mb-1.5 flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <Layers className="h-3.5 w-3.5 text-indigo-500" />
                                                <span className="text-xs font-medium text-slate-700">{s.name}</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeSpec(s.specId)}
                                                className="text-xs text-slate-400 hover:text-rose-500">移除
                                                                        </button>
                                        </div>
                                        <div className="flex flex-wrap gap-1.5">
                                            {s.values.map(v => {
                                                const tpl = specs.find(x => x.id === s.specId);
                                                const opts = tpl?.values || [];

                                                if (!opts.includes(v)) {
                                                    return (
                                                        <span
                                                            key={v}
                                                            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700">
                                                            {v}
                                                            <button
                                                                type="button"
                                                                onClick={() => toggleSpecValue(s.specId, v)}
                                                                className="text-slate-400 hover:text-rose-500">
                                                                <X className="h-3 w-3" />
                                                            </button>
                                                        </span>
                                                    );
                                                }

                                                return (
                                                    <button
                                                        key={v}
                                                        type="button"
                                                        onClick={() => toggleSpecValue(s.specId, v)}
                                                        className="rounded border border-indigo-200 bg-white px-2 py-0.5 text-xs text-indigo-700 hover:bg-indigo-50">
                                                        {v}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Field>
                    <div className="grid grid-cols-3 gap-3">
                        <Field label="售价" required>
                            <Input
                                type="number"
                                value={price}
                                onChange={e => setPrice(Number(e.target.value))}
                                min={0}
                                step="0.01" />
                        </Field>
                        <Field label="库存" required>
                            <Input
                                type="number"
                                value={stock}
                                onChange={e => setStock(Number(e.target.value))}
                                min={0} />
                        </Field>
                        <Field label="状态">
                            <select
                                value={status}
                                onChange={e => setStatus(e.target.value as Product["status"])}
                                className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500">
                                <option value="on_sale">在售</option>
                                <option value="off_shelf">下架</option>
                                <option value="out_of_stock">缺货</option>
                            </select>
                        </Field>
                    </div>
                    <Field label="封面图 URL" hint="留空自动生成占位图">
                        <Input
                            value={cover}
                            onChange={e => setCover(e.target.value)}
                            placeholder="https://..." />
                    </Field>
                    <Field label="商品描述">
                        <textarea
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            rows={3}
                            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            placeholder="卖点、规格参数、材质等" />
                    </Field>
                </div>
                <div
                    className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
                    <Button variant="outline" onClick={onClose}>取消
                                  </Button>
                    <Button onClick={submit} disabled={saving}>
                        {saving ? "保存中…" : isEdit ? "保存修改" : "创建商品"}
                    </Button>
                </div>
            </div>
        </div>
    );
}

function ProductDetailDialog(
    {
        product,
        onClose,
        onPreview
    }: {
        product: Product | null;
        onClose: () => void;
        onPreview: (img: { url: string; name: string }) => void;
    }
) {
    if (!product)
        return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
            <div
                className="flex max-h-[90vh] w-full max-w-xl flex-col rounded-lg bg-white shadow-xl">
                <div
                    className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
                    <h3 className="text-base font-semibold text-slate-900">商品详情</h3>
                    <button
                        onClick={onClose}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100">
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
                    <div className="flex gap-4">
                        <div className="relative h-28 w-28 shrink-0">
                            <button
                                type="button"
                                onClick={() => onPreview({ url: product.cover, name: product.name })}
                                className="group relative block cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                title="点击预览">
                                {}
                                <img
                                    src={product.cover}
                                    alt={product.name}
                                    className="h-28 w-28 rounded-md border border-slate-200 object-cover transition group-hover:brightness-90" />
                                <span
                                    className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-md bg-slate-900/0 opacity-0 transition group-hover:bg-slate-900/30 group-hover:opacity-100">
                                    <Maximize2 className="h-5 w-5 text-white drop-shadow" />
                                </span>
                            </button>
                            <span
                                className="absolute right-1 top-1 rounded bg-slate-900/70 px-1.5 py-0.5 text-[10px] font-medium text-white tracking-wide">案例图
                                              </span>
                            <span
                                className="absolute inset-x-0 bottom-0 rounded-b-md bg-slate-900/60 px-1 py-0.5 text-center text-[10px] font-medium text-white tracking-wide">仅作示例</span>
                        </div>
                        <div className="flex-1 space-y-1.5 text-sm">
                            <div className="text-lg font-semibold text-slate-900">{product.name}</div>
                            <div className="text-xs text-slate-400">SKU：{product.sku}</div>
                            <div className="text-xs text-slate-500">类目：{product.categoryName || "-"}· 品牌：
                                                <span className="text-slate-700">{product.brandName || "未关联"}</span>
                            </div>
                            <div className="flex items-center gap-2 pt-1">
                                <span className="text-lg font-semibold text-rose-600 tabular-nums">¥{product.price.toFixed(2)}
                                </span>
                                <span className="text-xs text-slate-400">· 库存 {product.stock}· 销量 {product.sales}</span>
                            </div>
                        </div>
                    </div>
                    <div>
                        <div className="mb-1.5 text-xs font-medium text-slate-700">商品规格</div>
                        {product.specs.length === 0 ? <div className="text-xs text-slate-400">该商品未设置规格</div> : <div className="space-y-2">
                            {product.specs.map(s => <div
                                key={s.specId}
                                className="rounded-md border border-slate-200 bg-slate-50 p-2.5">
                                <div className="mb-1 text-xs font-medium text-slate-700">{s.name}</div>
                                <div className="flex flex-wrap gap-1.5">
                                    {s.values.map(v => <span
                                        key={v}
                                        className="inline-flex items-center rounded border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-700">
                                        {v}
                                    </span>)}
                                </div>
                            </div>)}
                        </div>}
                    </div>
                    <div>
                        <div className="mb-1 text-xs font-medium text-slate-700">商品描述</div>
                        <div
                            className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
                            {product.description || "暂无描述"}
                        </div>
                    </div>
                </div>
                <div
                    className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
                    <Button variant="outline" onClick={onClose}>关闭
                                  </Button>
                </div>
            </div>
        </div>
    );
}

function Field(
    {
        label,
        required,
        hint,
        children
    }: {
        label: string;
        required?: boolean;
        hint?: string;
        children: React.ReactNode;
    }
) {
    return (
        <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
                {label}
                {required && <span className="ml-0.5 text-rose-500">*</span>}
                {hint && <span className="ml-2 text-[11px] font-normal text-slate-400">{hint}</span>}
            </label>
            {children}
        </div>
    );
}