import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cat = db.categories.find(id);
  if (!cat) return NextResponse.json({ success: false, error: "类目不存在" }, { status: 404 });
  return NextResponse.json({ success: true, data: cat });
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
  if (body.parentId === null || typeof body.parentId === "string") allowed.parentId = body.parentId;
  if (typeof body.sort === "number" && Number.isFinite(body.sort)) allowed.sort = body.sort;
  if (body.status === "active" || body.status === "disabled") allowed.status = body.status;
  if (Object.keys(allowed).length === 0) {
    return NextResponse.json({ success: false, error: "无有效更新字段" }, { status: 400 });
  }
  try {
    const cat = db.categories.update(id, allowed);
    if (!cat) return NextResponse.json({ success: false, error: "类目不存在" }, { status: 404 });
    return NextResponse.json({ success: true, data: cat });
  } catch (e) {
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "更新失败" },
      { status: 400 }
    );
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = db.categories.remove(id);
  if (!ok) return NextResponse.json({ success: false, error: "类目不存在" }, { status: 404 });
  return NextResponse.json({ success: true });
}
