"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  FolderTree,
  ChevronRight,
  ChevronDown,
  X,
  CornerDownRight,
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

export default function CategoriesPage() {
  const [list, setList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (keyword) params.set("keyword", keyword);
      if (status) params.set("status", status);
      const res = await fetch(`/api/categories?${params}`);
      if (!res.ok) throw new Error(`请求失败 (${res.status})`);
      const json = await res.json();
      if (json.success) setList(json.data);
      else toast.error(json.error || "加载类目失败");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "加载类目失败");
    } finally {
      setLoading(false);
    }
  }, [keyword, status]);

  useEffect(() => {
    load();
  }, [load]);

  // 计算节点深度
  const depthMap = useMemo(() => {
    const m = new Map<string, number>();
    const byId = new Map(list.map((c) => [c.id, c]));
    const getDepth = (id: string, guard = 0): number => {
      if (guard > 5) return 0;
      if (m.has(id)) return m.get(id)!;
      const c = byId.get(id);
      if (!c || !c.parentId) {
        m.set(id, 0);
        return 0;
      }
      const d = getDepth(c.parentId, guard + 1) + 1;
      m.set(id, d);
      return d;
    };
    list.forEach((c) => getDepth(c.id));
    return m;
  }, [list]);

  // 父子关系
  const childrenOf = useMemo(() => {
    const m = new Map<string | null, Category[]>();
    list.forEach((c) => {
      const key = c.parentId;
      if (!m.has(key)) m.set(key, []);
      m.get(key)!.push(c);
    });
    m.forEach((arr) => arr.sort((a, b) => a.sort - b.sort));
    return m;
  }, [list]);

  const roots = childrenOf.get(null) || [];

  // 过滤命中的节点及其所有祖先（保持树完整）
  const visibleIds = useMemo(() => {
    if (!keyword && !status) return null;
    const matched = new Set<string>();
    list.forEach((c) => {
      const matchK = !keyword || c.name.toLowerCase().includes(keyword.toLowerCase());
      const matchS = !status || c.status === status;
      if (matchK && matchS) matched.add(c.id);
    });
    const visible = new Set(matched);
    matched.forEach((id) => {
      let cur = list.find((c) => c.id === id);
      while (cur && cur.parentId) {
        visible.add(cur.parentId);
        cur = list.find((c) => c.id === cur!.parentId);
      }
    });
    return visible;
  }, [keyword, status, list]);

  const isVisible = (id: string) => !visibleIds || visibleIds.has(id);

  const toggle = (id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const onCreate = (parent: Category | null) => {
    setEditing(parent ? ({ id: "", name: "", parentId: parent.id, sort: 0, status: "active", createdAt: "" } as Category) : null);
    setDialogOpen(true);
  };
  const onEdit = (c: Category) => {
    setEditing(c);
    setDialogOpen(true);
  };
  const onDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/categories/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`请求失败 (${res.status})`);
      const json = await res.json();
      if (json.success) {
        toast.success("类目已删除");
        setDeleteTarget(null);
        load();
      } else {
        toast.error(json.error || "删除失败");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "删除失败");
    }
  };

  const onToggleStatus = async (c: Category) => {
    const next = c.status === "active" ? "disabled" : "active";
    try {
      const res = await fetch(`/api/categories/${c.id}`, {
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

  const renderRow = (c: Category) => {
    const depth = depthMap.get(c.id) || 0;
    const children = childrenOf.get(c.id) || [];
    const hasChildren = children.length > 0;
    const isCollapsed = collapsed.has(c.id);
    if (!isVisible(c.id)) return null;
    return (
      <RowGroup key={c.id}>
        <CategoryRow
          c={c}
          depth={depth}
          hasChildren={hasChildren}
          isCollapsed={isCollapsed}
          onToggle={() => toggle(c.id)}
          onAddChild={() => onCreate(c)}
          onEdit={() => onEdit(c)}
          onDelete={() => setDeleteTarget(c)}
          onToggleStatus={() => onToggleStatus(c)}
        />
        {hasChildren &&
          !isCollapsed &&
          children.map((ch) => renderRow(ch))}
      </RowGroup>
    );
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="类目管理"
        description="维护一/二/三级商品类目结构，最多支持 3 级嵌套"
        action={
          <Button onClick={() => onCreate(null)}>
            <Plus className="mr-1.5 h-4 w-4" />
            新建一级类目
          </Button>
        }
      />

      <Section title="筛选条件" description="支持按名称、状态检索，自动展开命中节点">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-[280px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索类目名称"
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
          <Button
            variant="outline"
            onClick={() => { setKeyword(""); setStatus(""); }}
          >
            重置
          </Button>
        </div>
      </Section>

      <Section
        title="类目树"
        description={`共 ${list.length} 个类目 · 一级 ${roots.length} 个`}
        right={
          loading ? (
            <span className="text-xs text-slate-400">加载中…</span>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => setCollapsed(new Set())}
                className="text-xs text-slate-500 hover:text-indigo-600"
              >
                全部展开
              </button>
              <span className="text-slate-300">·</span>
              <button
                onClick={() => setCollapsed(new Set(list.map((c) => c.id)))}
                className="text-xs text-slate-500 hover:text-indigo-600"
              >
                全部折叠
              </button>
            </div>
          )
        }
      >
        {list.length === 0 && !loading ? (
          <EmptyState
            icon={FolderTree}
            title="还没有类目"
            description="从一级类目开始搭建，商品会归属到具体的叶子类目"
            action={
              <Button onClick={() => onCreate(null)}>
                <Plus className="mr-1.5 h-4 w-4" />
                新建一级类目
              </Button>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">类目名称</th>
                  <th className="px-4 py-3 text-left">级别</th>
                  <th className="px-4 py-3 text-left">商品数</th>
                  <th className="px-4 py-3 text-left">排序</th>
                  <th className="px-4 py-3 text-left">状态</th>
                  <th className="px-4 py-3 text-left">创建时间</th>
                  <th className="px-4 py-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {roots.map((c) => renderRow(c))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <CategoryDialog
        open={dialogOpen}
        category={editing}
        allCategories={list}
        onClose={() => setDialogOpen(false)}
        onSaved={() => {
          setDialogOpen(false);
          load();
        }}
      />
      <ConfirmDialog
        open={!!deleteTarget}
        title="删除类目"
        description={
          deleteTarget
            ? `确定删除「${deleteTarget.name}」？若有子类目或商品将无法删除。`
            : ""
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={onDelete}
        confirmText="删除"
        danger
      />
    </div>
  );
}

function RowGroup({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function CategoryRow({
  c,
  depth,
  hasChildren,
  isCollapsed,
  onToggle,
  onAddChild,
  onEdit,
  onDelete,
  onToggleStatus,
}: {
  c: Category;
  depth: number;
  hasChildren: boolean;
  isCollapsed: boolean;
  onToggle: () => void;
  onAddChild: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleStatus: () => void;
}) {
  const levelLabel = ["一级", "二级", "三级"][depth] || `${depth + 1} 级`;
  const levelTone =
    depth === 0
      ? "bg-indigo-50 text-indigo-700 border-indigo-100"
      : depth === 1
        ? "bg-sky-50 text-sky-700 border-sky-100"
        : "bg-slate-100 text-slate-600 border-slate-200";
  return (
    <tr className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
      <td className="px-4 py-3">
        <div className="flex items-center" style={{ paddingLeft: depth * 28 }}>
          {hasChildren ? (
            <button
              onClick={onToggle}
              className="mr-1.5 flex h-5 w-5 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              {isCollapsed ? (
                <ChevronRight className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          ) : (
            <span className="mr-1.5 inline-block h-5 w-5" />
          )}
          <FolderTree
            className={`mr-1.5 h-3.5 w-3.5 ${
              depth === 0 ? "text-indigo-500" : "text-slate-400"
            }`}
          />
          <span className={`font-medium ${depth === 0 ? "text-slate-900" : "text-slate-700"}`}>
            {c.name}
          </span>
        </div>
      </td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${levelTone}`}>
          {levelLabel}
        </span>
      </td>
      <td className="px-4 py-3 tabular-nums text-slate-600">{c.productCount ?? 0}</td>
      <td className="px-4 py-3 tabular-nums text-slate-600">{c.sort}</td>
      <td className="px-4 py-3">
        <StatusBadge tone={c.status === "active" ? "success" : "neutral"}>
          {c.status === "active" ? "启用" : "停用"}
        </StatusBadge>
      </td>
      <td className="px-4 py-3 text-xs text-slate-500">
        {new Date(c.createdAt).toLocaleString("zh-CN", { hour12: false })}
      </td>
      <td className="px-4 py-3 text-right">
        <div className="inline-flex items-center gap-1">
          {depth < 2 && (
            <button
              onClick={onAddChild}
              className="rounded px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-50"
            >
              <CornerDownRight className="mr-0.5 inline h-3 w-3" />
              新增子类目
            </button>
          )}
          <button
            onClick={onToggleStatus}
            className="rounded px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"
          >
            {c.status === "active" ? "停用" : "启用"}
          </button>
          <button
            onClick={onEdit}
            className="rounded px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-50"
          >
            <Pencil className="mr-0.5 inline h-3 w-3" />
            编辑
          </button>
          <button
            onClick={onDelete}
            className="rounded px-2 py-1 text-xs text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="mr-0.5 inline h-3 w-3" />
            删除
          </button>
        </div>
      </td>
    </tr>
  );
}

function CategoryDialog({
  open,
  category,
  allCategories,
  onClose,
  onSaved,
}: {
  open: boolean;
  category: Category | null;
  allCategories: Category[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState<string | null>(null);
  const [sort, setSort] = useState(0);
  const [status, setStatus] = useState<"active" | "disabled">("active");
  const [saving, setSaving] = useState(false);

  const isEdit = !!category && !!category.id;

  // 计算当前节点的深度
  const getDepth = (id: string | null, guard = 0): number => {
    if (!id) return -1;
    if (guard > 5) return 0;
    const c = allCategories.find((x) => x.id === id);
    if (!c || !c.parentId) return 0;
    return getDepth(c.parentId, guard + 1) + 1;
  };

  const currentDepth = isEdit ? getDepth(category!.id) : -1;

  // 构造级联路径展示
  const buildPath = (id: string | null): string => {
    if (!id) return "—";
    const path: string[] = [];
    let cur = allCategories.find((c) => c.id === id);
    let guard = 0;
    while (cur && guard < 5) {
      path.unshift(cur.name);
      cur = cur.parentId ? allCategories.find((c) => c.id === cur!.parentId) : undefined;
      guard++;
    }
    return path.join(" / ");
  };

  // 编辑时禁止选择超过 2 级的父级（即只能选 0 或 1 级）；新建时同样限制
  const parentOptions = allCategories.filter((c) => {
    if (c.id === category?.id) return false;
    const d = getDepth(c.id);
    // 允许的父级深度为 0 或 1
    return d < 2;
  });

  useEffect(() => {
    if (open) {
      setName(category?.name || "");
      setParentId(category?.parentId ?? null);
      setSort(category?.sort ?? 0);
      setStatus(category?.status || "active");
    }
  }, [open, category]);

  const submit = async () => {
    if (!name) {
      toast.error("请填写类目名称");
      return;
    }
    setSaving(true);
    try {
      const url = isEdit ? `/api/categories/${category!.id}` : "/api/categories";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, parentId, sort, status }),
      });
      if (!res.ok) throw new Error(`请求失败 (${res.status})`);
      const json = await res.json();
      if (json.success) {
        toast.success(isEdit ? "类目已更新" : "类目已创建");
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

  const targetDepth = isEdit ? currentDepth : (parentId ? getDepth(parentId) + 1 : 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-lg rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <h3 className="text-base font-semibold text-slate-900">
            {isEdit ? "编辑类目" : "新建类目"}
          </h3>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-3 px-5 py-4">
          {isEdit && (
            <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
              当前路径：<span className="text-slate-700">{buildPath(category!.id)}</span>
            </div>
          )}
          <Field label="类目名称" required>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="如：衬衫" />
          </Field>
          <Field
            label="父级类目"
            hint="不选则为一级类目；最多支持 3 级"
          >
            <select
              value={parentId || ""}
              onChange={(e) => setParentId(e.target.value || null)}
              className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="">— 无（一级类目）—</option>
              {parentOptions.map((c) => {
                const d = getDepth(c.id);
                const prefix = d === 0 ? "" : d === 1 ? "　└ " : "　　　└ ";
                return (
                  <option key={c.id} value={c.id}>
                    {prefix}
                    {c.name}
                  </option>
                );
              })}
            </select>
          </Field>
          <div className="rounded-md border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs text-indigo-700">
            保存后本类目将位于{" "}
            <span className="font-medium">
              {["一级", "二级", "三级"][targetDepth] || `${targetDepth + 1} 级`}
            </span>
            ，最多 3 级。
          </div>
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
            {saving ? "保存中…" : isEdit ? "保存修改" : "创建类目"}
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
