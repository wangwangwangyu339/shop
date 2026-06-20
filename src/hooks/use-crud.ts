"use client";

import { useCallback } from "react";
import { toast } from "sonner";

export function useDelete(
  endpoint: string,
  label: string,
  onSuccess: () => void,
) {
  return useCallback(
    async (id: string) => {
      const res = await fetch(`${endpoint}/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        toast.success(`${label}已删除`);
        onSuccess();
      } else {
        toast.error(json.error || "删除失败");
      }
    },
    [endpoint, label, onSuccess],
  );
}

export function useToggleStatus(
  endpoint: string,
  onSuccess: () => void,
) {
  return useCallback(
    async (id: string, currentStatus: "active" | "disabled") => {
      const next = currentStatus === "active" ? "disabled" : "active";
      const res = await fetch(`${endpoint}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(next === "active" ? "已启用" : "已停用");
        onSuccess();
      } else {
        toast.error(json.error || "操作失败");
      }
    },
    [endpoint, onSuccess],
  );
}

export async function submitForm<T extends Record<string, unknown>>(opts: {
  endpoint: string;
  id?: string;
  data: T;
  editLabel: string;
  createLabel: string;
}): Promise<boolean> {
  const { endpoint, id, data, editLabel, createLabel } = opts;
  const isEdit = !!id;
  const url = isEdit ? `${endpoint}/${id}` : endpoint;
  const method = isEdit ? "PUT" : "POST";
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (json.success) {
    toast.success(isEdit ? editLabel : createLabel);
    return true;
  }
  toast.error(json.error || "操作失败");
  return false;
}
