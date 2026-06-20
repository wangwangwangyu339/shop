import { NextRequest } from "next/server";
import { db } from "@/lib/mock-db";
import { ok, err, parseBodyOrError } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyword = (searchParams.get("keyword") || "").trim().toLowerCase();
  const status = searchParams.get("status") || "";

  let list = db.specs.list();
  if (keyword) {
    list = list.filter(
      (s) => s.name.toLowerCase().includes(keyword) || s.values.some((v) => v.toLowerCase().includes(keyword))
    );
  }
  if (status) {
    list = list.filter((s) => s.status === status);
  }
  return ok(list);
}

export async function POST(req: NextRequest) {
  const result = await parseBodyOrError<{ name?: string; values?: string[]; sort?: number; status?: "active" | "disabled" }>(req);
  if (result.error) return result.error;
  const body = result.body;
  if (!body.name) {
    return err("规格名称不能为空");
  }
  if (!body.values || !Array.isArray(body.values) || body.values.length === 0) {
    return err("至少需要一个规格值");
  }
  const spec = db.specs.create({
    name: body.name,
    values: body.values,
    sort: Number(body.sort ?? 0),
    status: body.status || "active",
  });
  return ok(spec);
}
