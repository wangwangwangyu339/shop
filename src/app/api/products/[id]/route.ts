import { NextRequest, NextResponse } from "next/server";
import { db, type ProductStatus } from "@/lib/mock-db";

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
  let body: Partial<{
    name: string;
    sku: string;
    categoryId: string;
    brandId: string | null;
    specs: Array<{ specId: string; name: string; values: string[] }>;
    price: number;
    stock: number;
    status: ProductStatus;
    cover: string;
    description: string;
  }>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "请求体格式错误" }, { status: 400 });
  }
  const p = db.products.update(id, body);
  if (!p) return NextResponse.json({ success: false, error: "商品不存在" }, { status: 404 });
  return NextResponse.json({ success: true, data: p });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = db.products.remove(id);
  if (!ok) return NextResponse.json({ success: false, error: "商品不存在" }, { status: 404 });
  return NextResponse.json({ success: true });
}
