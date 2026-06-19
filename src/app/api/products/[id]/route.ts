import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = db.products.find(id);
  if (!p) return NextResponse.json({ success: false, error: "商品不存在" }, { status: 404 });
  const categoryMap = new Map(db.categories.list().map((c) => [c.id, c.name]));
  return NextResponse.json({ success: true, data: { ...p, categoryName: categoryMap.get(p.categoryId) || "-" } });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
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
