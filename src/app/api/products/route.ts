import { NextRequest, NextResponse } from "next/server";
import { db, type ProductStatus } from "@/lib/mock-db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyword = (searchParams.get("keyword") || "").trim().toLowerCase();
  const categoryId = searchParams.get("categoryId") || "";
  const status = (searchParams.get("status") || "") as ProductStatus | "";
  const minPrice = Number(searchParams.get("minPrice") || 0);
  const maxPrice = Number(searchParams.get("maxPrice") || 0);
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") || 10)));

  const categoryMap = new Map(db.categories.list().map((c) => [c.id, c.name]));

  let list = db.products.list().map((p) => ({
    ...p,
    categoryName: categoryMap.get(p.categoryId) || "-",
  }));

  if (keyword) {
    list = list.filter(
      (p) => p.name.toLowerCase().includes(keyword) || p.sku.toLowerCase().includes(keyword)
    );
  }
  if (categoryId) {
    // 包含子级
    const childIds = new Set([categoryId]);
    db.categories.list().forEach((c) => {
      if (c.parentId === categoryId) childIds.add(c.id);
    });
    list = list.filter((p) => childIds.has(p.categoryId));
  }
  if (status) {
    list = list.filter((p) => p.status === status);
  }
  if (minPrice > 0) list = list.filter((p) => p.price >= minPrice);
  if (maxPrice > 0) list = list.filter((p) => p.price <= maxPrice);

  const total = list.length;
  const start = (page - 1) * pageSize;
  const items = list.slice(start, start + pageSize);

  return NextResponse.json({
    success: true,
    data: { items, total, page, pageSize },
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.name) {
    return NextResponse.json({ success: false, error: "商品名称不能为空" }, { status: 400 });
  }
  if (!body.categoryId) {
    return NextResponse.json({ success: false, error: "请选择类目" }, { status: 400 });
  }
  const product = db.products.create({
    name: body.name,
    sku: body.sku || `SKU${Date.now().toString().slice(-6)}`,
    categoryId: body.categoryId,
    price: Number(body.price || 0),
    stock: Number(body.stock || 0),
    status: body.status || "on_sale",
    cover: body.cover || `https://picsum.photos/seed/${Date.now()}/240/240`,
    description: body.description || "",
  });
  return NextResponse.json({ success: true, data: product });
}
