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
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "请求体格式错误" }, { status: 400 });
  }
  const allowed: Record<string, unknown> = {};
  if (typeof body.name === "string") allowed.name = body.name.slice(0, 200);
  if (typeof body.logo === "string") allowed.logo = body.logo.slice(0, 2000);
  if (typeof body.description === "string") allowed.description = body.description.slice(0, 2000);
  if (typeof body.sort === "number" && Number.isFinite(body.sort)) allowed.sort = body.sort;
  if (body.status === "active" || body.status === "disabled") allowed.status = body.status;
  if (Object.keys(allowed).length === 0) {
    return NextResponse.json({ success: false, error: "无有效更新字段" }, { status: 400 });
  }
  const b = db.brands.update(id, allowed);
  if (!b) return NextResponse.json({ success: false, error: "品牌不存在" }, { status: 404 });
  return NextResponse.json({ success: true, data: b });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = db.brands.remove(id);
  if (!ok) return NextResponse.json({ success: false, error: "品牌不存在" }, { status: 404 });
  return NextResponse.json({ success: true });
}
