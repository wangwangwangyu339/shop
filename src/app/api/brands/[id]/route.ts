import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = db.brands.find(id);
  if (!b) return NextResponse.json({ success: false, error: "品牌不存在" }, { status: 404 });
  return NextResponse.json({ success: true, data: b });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const b = db.brands.update(id, body);
  if (!b) return NextResponse.json({ success: false, error: "品牌不存在" }, { status: 404 });
  return NextResponse.json({ success: true, data: b });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = db.brands.remove(id);
  if (!ok) return NextResponse.json({ success: false, error: "品牌不存在" }, { status: 404 });
  return NextResponse.json({ success: true });
}
