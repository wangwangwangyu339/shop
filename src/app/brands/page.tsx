"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Tag,
  Package,
  ToggleLeft,
  ToggleRight,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/status-badge";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Section } from "@/components/section";

interface Brand {
  id: string;
  name: string;
  logo: string;
  description: string;
  sort: number;
  status: "active" | "disabled";
  createdAt: string;
  productCount?: number;
}

const STATUS_OPTIONS = [
  { value: "", label: "全部状态" },
  { value: "active", label: "启用" },
  { value: "disabled", label: "停用" },
];

export default function BrandsPage() {
  const [list, setList] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (keyword) params.set("keyword", keyword);
      if (status) params.set("status", status);
      const res = await fetch(`/api/brands?${params}`);
      if (!res.ok) throw new Error(`请求失败 (${res.status})`);
      const json = await res.json();
      if (json.success) setList(json.data);
      else toast.error(json.error || "加载品牌失败");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "加载品牌失败");
    } finally {
      setLoading(false);
    }
  }, [keyword, status]);

  useEffect(() => {
    load();
  }, [load]);

  const onCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };
  const onEdit = (b: Brand) => {
    setEditing(b);
    setDialogOpen(true);
  };
  const onDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/brands/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`请求失败 (${res.status})`);
      const json = await res.json();
      if (json.success) {
        toast.success("品牌已删除");
        setDeleteTarget(null);
        load();
      } else {
        toast.error(json.error || "删除失败");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "删除失败");
    }
  };
  const onToggleStatus = async (b: Brand) => {
    const next = b.status === "active" ? "disabled" : "active";
    try {
      const res = await fetch(`/api/brands/${b.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) throw new Error(`请求失败 (${res.status})`);
      const json = await res.json();
      if (json.success) {
        toast.success(next === "active" ? "已启用" : "已停用");
        load();
      } else {
        toast.error(json.error || "操作失败");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "操作失败");
    }
  };

  const activeCount = list.filter((b) => b.status === "active").length;
  const disabledCount = list.filter((b) => b.status === "disabled").length;

  return (
    <div className="space-y-4">
      <PageHeader
        title="品牌管理"
        description="维护商品关联的品牌信息，支持启用/停用、Logo 与描述管理"
        action={
          <Button onClick={onCreate}>
            <Plus className="mr-1.5 h-4 w-4" />
            新建品牌
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <KpiCard label="品牌总数" value={list.length} icon={Tag} tone="info" />
        <KpiCard label="启用中" value={activeCount} icon={ToggleRight} tone="success" />
        <KpiCard label="已停用" value={disabledCount} icon={ToggleLeft} tone="neutral" />
      </div>

      <Section title="筛选条件" description="按名称、状态检索">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-[280px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索品牌名称"
              className="pl-9"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <Button variant="outline" onClick={() => { setKeyword(""); setStatus(""); }}>
            重置
          </Button>
        </div>
      </Section>

      <Section
        title="品牌列表"
        description={`共 ${list.length} 个品牌`}
        right={
          loading ? <span className="text-xs text-slate-400">加载中…</span> : null
        }
      >
        {list.length === 0 && !loading ? (
          <EmptyState
            icon={Tag}
            title="还没有品牌"
            description="从创建第一个品牌开始，让商品拥有清晰归属"
            action={
              <Button onClick={onCreate}>
                <Plus className="mr-1.5 h-4 w-4" />
                新建品牌
              </Button>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">品牌</th>
                  <th className="px-4 py-3 text-left">描述</th>
                  <th className="px-4 py-3 text-left">商品数</th>
                  <th className="px-4 py-3 text-left">排序</th>
                  <th className="px-4 py-3 text-left">状态</th>
                  <th className="px-4 py-3 text-left">创建时间</th>
                  <th className="px-4 py-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {list.map((b) => (
                  <tr key={b.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-white">
                          {b.logo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={b.logo} alt={b.name} className="h-full w-full object-cover" />
                          ) : (
                            <Tag className="h-4 w-4 text-slate-400" />
                          )}
                        </div>
                        <div className="font-medium text-slate-900">{b.name}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{b.description || "—"}</td>
                    <td className="px-4 py-3 tabular-nums text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Package className="h-3.5 w-3.5 text-slate-400" />
                        {b.productCount ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-slate-600">{b.sort}</td>
                    <td className="px-4 py-3">
                      <StatusBadge tone={b.status === "active" ? "success" : "neutral"}>
                        {b.status === "active" ? "启用" : "停用"}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {new Date(b.createdAt).toLocaleString("zh-CN", { hour12: false })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => onToggleStatus(b)}
                          className="rounded px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"
                        >
                          {b.status === "active" ? "停用" : "启用"}
                        </button>
                        <button
                          onClick={() => onEdit(b)}
                          className="rounded px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-50"
                        >
                          <Pencil className="mr-0.5 inline h-3 w-3" />
                          编辑
                        </button>
                        <button
                          onClick={() => setDeleteTarget(b)}
                          className="rounded px-2 py-1 text-xs text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="mr-0.5 inline h-3 w-3" />
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <BrandDialog
        open={dialogOpen}
        brand={editing}
        onClose={() => setDialogOpen(false)}
        onSaved={() => {
          setDialogOpen(false);
          load();
        }}
      />
      <ConfirmDialog
        open={!!deleteTarget}
        title="删除品牌"
        description={`确定删除品牌「${deleteTarget?.name}」？若该品牌下有关联商品，将无法删除。`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={onDelete}
        confirmText="删除"
        danger
      />
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  tone: "info" | "success" | "neutral";
}) {
  const toneClass = {
    info: "text-sky-600 bg-sky-50",
    success: "text-emerald-600 bg-emerald-50",
    neutral: "text-slate-500 bg-slate-100",
  }[tone];
  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
      <div className={`flex h-10 w-10 items-center justify-center rounded-md ${toneClass}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="text-xs uppercase tracking-wider text-slate-500">{label}</div>
        <div className="text-2xl font-semibold tabular-nums text-slate-900">{value}</div>
      </div>
    </div>
  );
}

function BrandDialog({
  open,
  brand,
  onClose,
  onSaved,
}: {
  open: boolean;
  brand: Brand | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState("");
  const [logo, setLogo] = useState("");
  const [description, setDescription] = useState("");
  const [sort, setSort] = useState(0);
  const [status, setStatus] = useState<"active" | "disabled">("active");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(brand?.name || "");
      setLogo(brand?.logo || "");
      setDescription(brand?.description || "");
      setSort(brand?.sort ?? 0);
      setStatus(brand?.status || "active");
    }
  }, [open, brand]);

  const submit = async () => {
    if (!name) {
      toast.error("请填写品牌名称");
      return;
    }
    setSaving(true);
    try {
      const url = brand ? `/api/brands/${brand.id}` : "/api/brands";
      const method = brand ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, logo, description, sort, status }),
      });
      if (!res.ok) throw new Error(`请求失败 (${res.status})`);
      const json = await res.json();
      if (json.success) {
        toast.success(brand ? "品牌已更新" : "品牌已创建");
        onSaved();
      } else {
        toast.error(json.error || "操作失败");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "操作失败");
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-lg rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <h3 className="text-base font-semibold text-slate-900">
            {brand ? "编辑品牌" : "新建品牌"}
          </h3>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-3 px-5 py-4">
          <Field label="品牌名称" required>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="如：Apple、华为" />
          </Field>
          <Field label="Logo URL" hint="支持 https 图片地址，留空将自动生成占位">
            <Input
              value={logo}
              onChange={(e) => setLogo(e.target.value)}
              placeholder="https://..."
            />
          </Field>
          <Field label="品牌描述">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="品牌的简介、定位、特点"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="排序" hint="数字越小排越前">
              <Input
                type="number"
                value={sort}
                onChange={(e) => setSort(Number(e.target.value))}
              />
            </Field>
            <Field label="状态">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "active" | "disabled")}
                className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="active">启用</option>
                <option value="disabled">停用</option>
              </select>
            </Field>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button onClick={submit} disabled={saving}>
            {saving ? "保存中…" : brand ? "保存修改" : "创建品牌"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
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
