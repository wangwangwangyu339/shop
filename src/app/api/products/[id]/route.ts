import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = db.products.find(id);
  if (!p) return NextResponse.json({ success: false, error: "商品不存在" }, { status: 404 });
  const category = db.categories.find(p.categoryId);
  const brand = p.brandId ? db.brands.find(p.brandId) : null;
  return NextResponse.json({
    success: true,
    data: {
      ...p,
      categoryName: category?.name || "-",
      brandName: brand?.name || "-",
    },
  });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "请求体格式错误" }, { status: 400 });
  }
  const allowed: Record<string, unknown> = {};
  if (typeof body.name === "string") allowed.name = body.name.slice(0, 500);
  if (typeof body.sku === "string") allowed.sku = body.sku.slice(0, 100);
  if (typeof body.categoryId === "string") allowed.categoryId = body.categoryId;
  if (body.brandId === null || typeof body.brandId === "string") allowed.brandId = body.brandId;
  if (Array.isArray(body.specs)) {
    allowed.specs = (body.specs as Array<Record<string, unknown>>)
      .filter((s) => typeof s.specId === "string" && typeof s.name === "string" && Array.isArray(s.values))
      .map((s) => ({
        specId: s.specId as string,
        name: (s.name as string).slice(0, 200),
        values: (s.values as unknown[]).filter((v): v is string => typeof v === "string").map((v) => v.slice(0, 200)),
      }));
  }
  if (typeof body.price === "number" && Number.isFinite(body.price) && body.price >= 0) allowed.price = body.price;
  if (typeof body.stock === "number" && Number.isInteger(body.stock) && body.stock >= 0) allowed.stock = body.stock;
  if (body.status === "on_sale" || body.status === "off_shelf" || body.status === "out_of_stock") allowed.status = body.status;
  if (typeof body.cover === "string") allowed.cover = body.cover.slice(0, 2000);
  if (typeof body.description === "string") allowed.description = body.description.slice(0, 5000);
  if (Object.keys(allowed).length === 0) {
    return NextResponse.json({ success: false, error: "无有效更新字段" }, { status: 400 });
  }
  const p = db.products.update(id, allowed);
  if (!p) return NextResponse.json({ success: false, error: "商品不存在" }, { status: 404 });
  return NextResponse.json({ success: true, data: p });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = db.products.remove(id);
  if (!ok) return NextResponse.json({ success: false, error: "商品不存在" }, { status: 404 });
  return NextResponse.json({ success: true });
}
