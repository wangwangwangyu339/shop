import { NextRequest } from "next/server";
import { db } from "@/lib/mock-db";
import { ok, err, parseBodyOrError } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyword = (searchParams.get("keyword") || "").trim().toLowerCase();
  const status = searchParams.get("status") || "";

  let list = db.brands.list();
  if (keyword) {
    list = list.filter((b) => b.name.toLowerCase().includes(keyword) || b.description.toLowerCase().includes(keyword));
  }
  if (status) {
    list = list.filter((b) => b.status === status);
  }
  return ok(list);
}

export async function POST(req: NextRequest) {
  const result = await parseBodyOrError<{ name?: string; logo?: string; description?: string; sort?: number; status?: "active" | "disabled" }>(req);
  if (result.error) return result.error;
  const body = result.body;
  if (!body.name) {
    return err("品牌名称不能为空");
  }
  const brand = db.brands.create({
    name: body.name,
    logo: body.logo || `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(body.name)}`,
    description: body.description || "",
    sort: Number(body.sort ?? 0),
    status: body.status || "active",
  });
  return ok(brand);
}
