import { NextRequest } from "next/server";
import { db } from "@/lib/mock-db";
import { ok, err, parseBodyOrError } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyword = (searchParams.get("keyword") || "").trim().toLowerCase();
  const status = searchParams.get("status") || "";
  const parentId = searchParams.get("parentId") || "";

  let list = db.categories.list();
  if (keyword) {
    list = list.filter((c) => c.name.toLowerCase().includes(keyword));
  }
  if (status) {
    list = list.filter((c) => c.status === status);
  }
  if (parentId) {
    list = list.filter((c) => c.parentId === parentId);
  }
  return ok(list);
}

export async function POST(req: NextRequest) {
  const result = await parseBodyOrError<{ name?: string; parentId?: string | null; sort?: number; status?: "active" | "disabled" }>(req);
  if (result.error) return result.error;
  const body = result.body;
  if (!body.name) {
    return err("类目名称不能为空");
  }
  try {
    const cat = db.categories.create({
      name: body.name,
      parentId: body.parentId || null,
      sort: Number(body.sort ?? 0),
      status: body.status || "active",
    });
    return ok(cat);
  } catch (e) {
    return err(e instanceof Error ? e.message : "创建失败");
  }
}
