import { NextRequest, NextResponse } from "next/server";
import { db, type ProductStatus } from "@/lib/mock-db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyword = (searchParams.get("keyword") || "").trim().toLowerCase();
  const categoryId = searchParams.get("categoryId") || "";
  const brandId = searchParams.get("brandId") || "";
  const status = (searchParams.get("status") || "") as ProductStatus | "";
  const minPrice = Number(searchParams.get("minPrice") || 0);
  const maxPrice = Number(searchParams.get("maxPrice") || 0);
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") || 10)));

  const categoryMap = new Map(db.categories.list().map((c) => [c.id, c.name]));
  const brandMap = new Map(db.brands.list().map((b) => [b.id, b.name]));

  let list = db.products.list().map((p) => ({
    ...p,
    categoryName: categoryMap.get(p.categoryId) || "-",
    brandName: p.brandId ? brandMap.get(p.brandId) || "-" : "-",
  }));

  if (keyword) {
    list = list.filter(
      (p) => p.name.toLowerCase().includes(keyword) || p.sku.toLowerCase().includes(keyword)
    );
  }
  if (categoryId) {
    // 包含子级（无论 2 级还是 3 级）
    const childIds = new Set([categoryId]);
    let added = true;
    while (added) {
      added = false;
      db.categories.list().forEach((c) => {
        if (c.parentId && childIds.has(c.parentId) && !childIds.has(c.id)) {
          childIds.add(c.id);
          added = true;
        }
      });
    }
    list = list.filter((p) => childIds.has(p.categoryId));
  }
  if (brandId) {
    list = list.filter((p) => p.brandId === brandId);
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
  let body: {
    name?: string;
    sku?: string;
    categoryId?: string;
    brandId?: string | null;
    specs?: Array<{ specId: string; name: string; values: string[] }>;
    price?: number;
    stock?: number;
    status?: ProductStatus;
    cover?: string;
    description?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "请求体格式错误" }, { status: 400 });
  }
  if (!body.name) {
    return NextResponse.json({ success: false, error: "商品名称不能为空" }, { status: 400 });
  }
  if (!body.categoryId) {
    return NextResponse.json({ success: false, error: "请选择类目" }, { status: 400 });
  }
  const price = Number(body.price || 0);
  const stock = Number(body.stock || 0);
  if (!Number.isFinite(price) || price < 0) {
    return NextResponse.json({ success: false, error: "价格不能为负数" }, { status: 400 });
  }
  if (!Number.isInteger(stock) || stock < 0) {
    return NextResponse.json({ success: false, error: "库存不能为负数" }, { status: 400 });
  }
  const validStatuses = ["on_sale", "off_shelf", "out_of_stock"] as const;
  const productStatus = validStatuses.includes(body.status as typeof validStatuses[number])
    ? (body.status as ProductStatus)
    : "on_sale";
  const product = db.products.create({
    name: body.name.slice(0, 500),
    sku: (body.sku || `SKU${Date.now().toString().slice(-6)}`).slice(0, 100),
    categoryId: body.categoryId,
    brandId: body.brandId || null,
    specs: body.specs || [],
    price,
    stock,
    status: productStatus,
    cover: body.cover || `https://picsum.photos/seed/${Date.now()}/240/240`,
    description: (body.description || "").slice(0, 5000),
  });
  return NextResponse.json({ success: true, data: product });
}
