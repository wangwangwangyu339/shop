import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyword = (searchParams.get("keyword") || "").trim().toLowerCase();
  const status = searchParams.get("status") || "";
  const parentId = searchParams.get("parentId") || "";

  let list = db.categories.list();
  if (keyword) {
    list = list.filter((c) => c.name.toLowerCase().includes(keyword));
  }
  if (status) {
    list = list.filter((c) => c.status === status);
  }
  if (parentId) {
    list = list.filter((c) => c.parentId === parentId);
  }
  return NextResponse.json({ success: true, data: list });
}

export async function POST(req: NextRequest) {
  let body: { name?: string; parentId?: string | null; sort?: number; status?: "active" | "disabled" };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "请求体格式错误" }, { status: 400 });
  }
  if (!body.name) {
    return NextResponse.json({ success: false, error: "类目名称不能为空" }, { status: 400 });
  }
  try {
    const cat = db.categories.create({
      name: body.name,
      parentId: body.parentId || null,
      sort: Number(body.sort ?? 0),
      status: body.status || "active",
    });
    return NextResponse.json({ success: true, data: cat });
  } catch (e) {
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : "创建失败" },
      { status: 400 }
    );
  }
}
