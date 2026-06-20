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
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "请求体格式错误" }, { status: 400 });
  }
  const allowed: Record<string, unknown> = {};
  if (typeof body.name === "string") allowed.name = body.name.slice(0, 200);
  if (Array.isArray(body.values)) {
    const vals = body.values.filter((v): v is string => typeof v === "string").map((v) => v.slice(0, 200));
    if (vals.length > 0) allowed.values = vals;
  }
  if (typeof body.sort === "number" && Number.isFinite(body.sort)) allowed.sort = body.sort;
  if (body.status === "active" || body.status === "disabled") allowed.status = body.status;
  if (Object.keys(allowed).length === 0) {
    return NextResponse.json({ success: false, error: "无有效更新字段" }, { status: 400 });
  }
  const s = db.specs.update(id, allowed);
  if (!s) return NextResponse.json({ success: false, error: "规格不存在" }, { status: 404 });
  return NextResponse.json({ success: true, data: s });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = db.specs.remove(id);
  if (!ok) return NextResponse.json({ success: false, error: "规格不存在" }, { status: 404 });
  return NextResponse.json({ success: true });
}
