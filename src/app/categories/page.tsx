"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  FolderTree,
  ChevronRight,
  ChevronDown,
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
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";
import { STATUS_META, type Category, type CategoryStatus } from "@/lib/mock-db";

type TreeNode = Category & { children: TreeNode[]; level: number };

function buildTree(list: Category[]): TreeNode[] {
  const map = new Map<string, TreeNode>();
  list.forEach((c) => map.set(c.id, { ...c, children: [], level: 0 }));
  const roots: TreeNode[] = [];
  list.forEach((c) => {
    const node = map.get(c.id)!;
    if (c.parentId && map.has(c.parentId)) {
      const parent = map.get(c.parentId)!;
      node.level = parent.level + 1;
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  });
  const sortRec = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => a.sort - b.sort);
    nodes.forEach((n) => sortRec(n.children));
  };
  sortRec(roots);
  return roots;
}

function flattenTree(roots: TreeNode[]): TreeNode[] {
  const out: TreeNode[] = [];
  const walk = (nodes: TreeNode[]) => {
    nodes.forEach((n) => {
      out.push(n);
      walk(n.children);
    });
  };
  walk(roots);
  return out;
}

export default function CategoriesPage() {
  const [list, setList] = React.useState<Category[]>([]);
  const [keyword, setKeyword] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("");
  const [loading, setLoading] = React.useState(true);
  const [collapsed, setCollapsed] = React.useState<Set<string>>(new Set());
  const [editing, setEditing] = React.useState<Category | null>(null);
  const [open, setOpen] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (keyword) params.set("keyword", keyword);
    if (statusFilter) params.set("status", statusFilter);
    const res = await fetch(`/api/categories?${params}`);
    const json = await res.json();
    if (json.success) setList(json.data);
    setLoading(false);
  }, [keyword, statusFilter]);

  React.useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const tree = React.useMemo(() => buildTree(list), [list]);
  const flat = React.useMemo(() => flattenTree(tree), [tree]);

  const visibleNodes = React.useMemo(() => {
    const out: TreeNode[] = [];
    const walk = (nodes: TreeNode[]) => {
      nodes.forEach((n) => {
        out.push(n);
        if (!collapsed.has(n.id)) walk(n.children);
      });
    };
    walk(tree);
    return out;
  }, [tree, collapsed]);

  const toggleCollapse = (id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openCreate = () => {
    setEditing(null);
    setOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setOpen(true);
  };

  const handleDelete = async (c: Category) => {
    if (!confirm(`确定删除类目「${c.name}」？子级类目也会被一并删除。`)) return;
    const res = await fetch(`/api/categories/${c.id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.success) {
      toast.success("已删除");
      load();
    } else {
      toast.error(json.error || "删除失败");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">类目管理</h1>
          <p className="mt-1 text-sm text-slate-500">
            维护商品类目层级结构，最多支持二级分类
          </p>
        </div>
        <Button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-700">
          <Plus className="mr-1.5 h-4 w-4" />
          新建类目
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索类目名称"
                className="h-9 w-64 pl-9"
              />
            </div>
            <Select value={statusFilter || "all"} onValueChange={(v) => setStatusFilter(v === "all" ? "" : v)}>
              <SelectTrigger className="h-9 w-40">
                <SelectValue placeholder="状态筛选" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="active">启用</SelectItem>
                <SelectItem value="disabled">禁用</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={load} className="h-9">
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              刷新
            </Button>
            <div className="ml-auto text-xs text-slate-500">
              共 {list.length} 个类目
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="border-b border-slate-100 bg-slate-50/50 px-5 py-2.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            类目树 · 共 {flat.length} 项
          </div>
          {loading ? (
            <div className="space-y-2 p-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded bg-slate-50" />
              ))}
            </div>
          ) : visibleNodes.length === 0 ? (
            <EmptyState onCreate={openCreate} />
          ) : (
            <ul className="divide-y divide-slate-100">
              {visibleNodes.map((n) => {
                const hasChildren = n.children.length > 0;
                const isCollapsed = collapsed.has(n.id);
                return (
                  <li
                    key={n.id}
                    className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-slate-50"
                  >
                    <div
                      style={{ paddingLeft: n.level * 24 }}
                      className="flex flex-1 items-center gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => hasChildren && toggleCollapse(n.id)}
                        className={cn(
                          "flex h-5 w-5 items-center justify-center rounded text-slate-400",
                          hasChildren ? "hover:bg-slate-200 hover:text-slate-600" : "invisible"
                        )}
                      >
                        {isCollapsed ? (
                          <ChevronRight className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                      {n.level === 0 ? (
                        <FolderTree className="h-4 w-4 text-indigo-500" />
                      ) : (
                        <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-slate-300" />
                      )}
                      <span className="text-sm font-medium text-slate-900">{n.name}</span>
                      <span className="text-[11px] text-slate-400">
                        排序 {n.sort}
                      </span>
                    </div>
                    <StatusBadge tone={STATUS_META.category[n.status as CategoryStatus].tone}>
                      {STATUS_META.category[n.status as CategoryStatus].label}
                    </StatusBadge>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {new Date(n.createdAt).toLocaleDateString("zh-CN")}
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-slate-500 hover:text-indigo-600"
                        onClick={() => openEdit(n)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-slate-500 hover:text-rose-600"
                        onClick={() => handleDelete(n)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <CategoryDialog
        open={open}
        onOpenChange={setOpen}
        editing={editing}
        list={list}
        onSaved={() => {
          setOpen(false);
          load();
        }}
      />
    </div>
  );
}

function CategoryDialog({
  open,
  onOpenChange,
  editing,
  list,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editing: Category | null;
  list: Category[];
  onSaved: () => void;
}) {
  const [name, setName] = React.useState("");
  const [parentId, setParentId] = React.useState<string>("");
  const [sort, setSort] = React.useState(0);
  const [status, setStatus] = React.useState<CategoryStatus>("active");
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setName(editing?.name || "");
      setParentId(editing?.parentId || "");
      setSort(editing?.sort ?? 0);
      setStatus((editing?.status as CategoryStatus) || "active");
    }
  }, [open, editing]);

  const submit = async () => {
    if (!name.trim()) {
      toast.error("请输入类目名称");
      return;
    }
    setSubmitting(true);
    const payload = {
      name: name.trim(),
      parentId: parentId || null,
      sort: Number(sort) || 0,
      status,
    };
    const url = editing ? `/api/categories/${editing.id}` : "/api/categories";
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

  // 编辑时不允许把类目挂到自己或自己的子级下
  const parentOptions = list.filter((c) => {
    if (!editing) return true;
    if (c.id === editing.id) return false;
    // 排除子类目
    let cur: Category | undefined = c;
    while (cur) {
      if (cur.parentId === editing.id) return false;
      cur = list.find((x) => x.id === cur!.parentId);
    }
    return true;
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "编辑类目" : "新建类目"}</DialogTitle>
          <DialogDescription>
            {editing ? "修改类目信息" : "创建一个新的商品类目"}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">类目名称</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：男装"
              maxLength={20}
            />
          </div>
          <div className="space-y-1.5">
            <Label>父级类目</Label>
            <Select value={parentId || "root"} onValueChange={(v) => setParentId(v === "root" ? "" : v)}>
              <SelectTrigger>
                <SelectValue placeholder="选择父级类目（不选则为顶级）" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="root">— 顶级类目 —</SelectItem>
                {parentOptions.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="sort">排序</Label>
              <Input
                id="sort"
                type="number"
                value={sort}
                onChange={(e) => setSort(Number(e.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>状态</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as CategoryStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">启用</SelectItem>
                  <SelectItem value="disabled">禁用</SelectItem>
                </SelectContent>
              </Select>
            </div>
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

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <FolderTree className="h-5 w-5" />
      </div>
      <div className="mt-3 text-sm font-medium text-slate-900">暂无类目</div>
      <div className="mt-1 text-xs text-slate-500">创建第一个商品类目以开始组织商品</div>
      <Button onClick={onCreate} size="sm" className="mt-4 bg-indigo-600 hover:bg-indigo-700">
        <Plus className="mr-1.5 h-3.5 w-3.5" />
        新建类目
      </Button>
    </div>
  );
}
