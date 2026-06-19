import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyword = (searchParams.get("keyword") || "").trim().toLowerCase();
  const status = searchParams.get("status") || "";

  let list = db.categories.list();
  if (keyword) {
    list = list.filter((c) => c.name.toLowerCase().includes(keyword));
  }
  if (status) {
    list = list.filter((c) => c.status === status);
  }
  return NextResponse.json({ success: true, data: list });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.name) {
    return NextResponse.json({ success: false, error: "类目名称不能为空" }, { status: 400 });
  }
  const cat = db.categories.create({
    name: body.name,
    parentId: body.parentId || null,
    sort: Number(body.sort ?? 0),
    status: body.status || "active",
  });
  return NextResponse.json({ success: true, data: cat });
}
