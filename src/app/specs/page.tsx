"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, Plus, Pencil, Trash2, Layers, ToggleLeft, ToggleRight, X, Plus as PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/status-badge";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Section } from "@/components/section";

interface Spec {
  id: string;
  name: string;
  values: string[];
  sort: number;
  status: "active" | "disabled";
  createdAt: string;
}

const STATUS_OPTIONS = [
  { value: "", label: "全部状态" },
  { value: "active", label: "启用" },
  { value: "disabled", label: "停用" },
];

export default function SpecsPage() {
  const [list, setList] = useState<Spec[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Spec | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Spec | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (keyword) params.set("keyword", keyword);
      if (status) params.set("status", status);
      const res = await fetch(`/api/specs?${params}`);
      if (!res.ok) throw new Error(`请求失败 (${res.status})`);
      const json = await res.json();
      if (json.success) setList(json.data);
      else toast.error(json.error || "加载规格失败");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "加载规格失败");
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
  const onEdit = (s: Spec) => {
    setEditing(s);
    setDialogOpen(true);
  };
  const onDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/specs/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`请求失败 (${res.status})`);
      const json = await res.json();
      if (json.success) {
        toast.success("规格已删除");
        setDeleteTarget(null);
        load();
      } else {
        toast.error(json.error || "删除失败");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "删除失败");
    }
  };
  const onToggleStatus = async (s: Spec) => {
    const next = s.status === "active" ? "disabled" : "active";
    try {
      const res = await fetch(`/api/specs/${s.id}`, {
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

  const totalValues = list.reduce((sum, s) => sum + s.values.length, 0);
  const activeCount = list.filter((s) => s.status === "active").length;

  return (
    <div className="space-y-4">
      <PageHeader
        title="规格管理"
        description="维护商品可用的规格模板（如颜色、尺寸、容量），商品可按需引用并选择具体值"
        action={
          <Button onClick={onCreate}>
            <Plus className="mr-1.5 h-4 w-4" />
            新建规格
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <KpiCard label="规格模板" value={list.length} icon={Layers} tone="info" />
        <KpiCard label="启用中" value={activeCount} icon={ToggleRight} tone="success" />
        <KpiCard label="规格值总数" value={totalValues} icon={PlusIcon} tone="neutral" />
      </div>

      <Section title="筛选条件" description="按名称/规格值搜索">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-[280px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索规格名或值"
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
        title="规格模板"
        description={`共 ${list.length} 个模板`}
        right={loading ? <span className="text-xs text-slate-400">加载中…</span> : null}
      >
        {list.length === 0 && !loading ? (
          <EmptyState
            icon={Layers}
            title="还没有规格模板"
            description="先建立规格模板（如「颜色」），商品就可以引用并选择具体值"
            action={
              <Button onClick={onCreate}>
                <Plus className="mr-1.5 h-4 w-4" />
                新建规格
              </Button>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">规格名</th>
                  <th className="px-4 py-3 text-left">规格值</th>
                  <th className="px-4 py-3 text-left">排序</th>
                  <th className="px-4 py-3 text-left">状态</th>
                  <th className="px-4 py-3 text-left">创建时间</th>
                  <th className="px-4 py-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {list.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{s.name}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {s.values.map((v) => (
                          <span
                            key={v}
                            className="inline-flex items-center rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700"
                          >
                            {v}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-slate-600">{s.sort}</td>
                    <td className="px-4 py-3">
                      <StatusBadge tone={s.status === "active" ? "success" : "neutral"}>
                        {s.status === "active" ? "启用" : "停用"}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {new Date(s.createdAt).toLocaleString("zh-CN", { hour12: false })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => onToggleStatus(s)}
                          className="rounded px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"
                        >
                          {s.status === "active" ? "停用" : "启用"}
                        </button>
                        <button
                          onClick={() => onEdit(s)}
                          className="rounded px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-50"
                        >
                          <Pencil className="mr-0.5 inline h-3 w-3" />
                          编辑
                        </button>
                        <button
                          onClick={() => setDeleteTarget(s)}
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

      <SpecDialog
        open={dialogOpen}
        spec={editing}
        onClose={() => setDialogOpen(false)}
        onSaved={() => {
          setDialogOpen(false);
          load();
        }}
      />
      <ConfirmDialog
        open={!!deleteTarget}
        title="删除规格"
        description={`确定删除规格「${deleteTarget?.name}」？商品已引用此规格时无法删除。`}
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

function SpecDialog({
  open,
  spec,
  onClose,
  onSaved,
}: {
  open: boolean;
  spec: Spec | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState("");
  const [values, setValues] = useState<string[]>([]);
  const [newValue, setNewValue] = useState("");
  const [sort, setSort] = useState(0);
  const [status, setStatus] = useState<"active" | "disabled">("active");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(spec?.name || "");
      setValues(spec?.values || []);
      setNewValue("");
      setSort(spec?.sort ?? 0);
      setStatus(spec?.status || "active");
    }
  }, [open, spec]);

  const addValue = () => {
    const v = newValue.trim();
    if (!v) return;
    if (values.includes(v)) {
      toast.error("规格值已存在");
      return;
    }
    setValues([...values, v]);
    setNewValue("");
  };
  const removeValue = (v: string) => setValues(values.filter((x) => x !== v));

  const submit = async () => {
    if (!name) {
      toast.error("请填写规格名");
      return;
    }
    if (values.length === 0) {
      toast.error("至少添加一个规格值");
      return;
    }
    setSaving(true);
    try {
      const url = spec ? `/api/specs/${spec.id}` : "/api/specs";
      const method = spec ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, values, sort, status }),
      });
      if (!res.ok) throw new Error(`请求失败 (${res.status})`);
      const json = await res.json();
      if (json.success) {
        toast.success(spec ? "规格已更新" : "规格已创建");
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
            {spec ? "编辑规格" : "新建规格"}
          </h3>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-3 px-5 py-4">
          <Field label="规格名" required hint="如：颜色、尺寸、容量">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="如：颜色"
            />
          </Field>
          <Field
            label="规格值"
            required
            hint="回车或点击 + 添加，商品可按需勾选具体值"
          >
            <div className="rounded-md border border-slate-200 bg-slate-50 p-2">
              <div className="flex flex-wrap gap-1.5">
                {values.map((v) => (
                  <span
                    key={v}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
                  >
                    {v}
                    <button
                      type="button"
                      onClick={() => removeValue(v)}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <div className="inline-flex items-center gap-1">
                  <Input
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addValue();
                      }
                    }}
                    placeholder="新增值"
                    className="h-7 w-24 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addValue}
                    className="flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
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
            {saving ? "保存中…" : spec ? "保存修改" : "创建规格"}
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
