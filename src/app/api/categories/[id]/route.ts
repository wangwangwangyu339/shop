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
  const body = await req.json();
  const cat = db.categories.update(id, body);
  if (!cat) return NextResponse.json({ success: false, error: "类目不存在" }, { status: 404 });
  return NextResponse.json({ success: true, data: cat });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = db.categories.remove(id);
  if (!ok) return NextResponse.json({ success: false, error: "类目不存在" }, { status: 404 });
  return NextResponse.json({ success: true });
}
