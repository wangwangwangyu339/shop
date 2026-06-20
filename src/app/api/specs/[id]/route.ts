import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = db.specs.find(id);
  if (!s) return NextResponse.json({ success: false, error: "规格不存在" }, { status: 404 });
  return NextResponse.json({ success: true, data: s });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let body: Partial<{ name: string; values: string[]; sort: number; status: "active" | "disabled" }>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "请求体格式错误" }, { status: 400 });
  }
  const s = db.specs.update(id, body);
  if (!s) return NextResponse.json({ success: false, error: "规格不存在" }, { status: 404 });
  return NextResponse.json({ success: true, data: s });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = db.specs.remove(id);
  if (!ok) return NextResponse.json({ success: false, error: "规格不存在" }, { status: 404 });
  return NextResponse.json({ success: true });
}
