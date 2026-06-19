import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyword = (searchParams.get("keyword") || "").trim().toLowerCase();
  const status = searchParams.get("status") || "";

  let list = db.specs.list();
  if (keyword) {
    list = list.filter(
      (s) => s.name.toLowerCase().includes(keyword) || s.values.some((v) => v.toLowerCase().includes(keyword))
    );
  }
  if (status) {
    list = list.filter((s) => s.status === status);
  }
  return NextResponse.json({ success: true, data: list });
}

export async function POST(req: NextRequest) {
  let body: { name?: string; values?: string[]; sort?: number; status?: "active" | "disabled" };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "请求体格式错误" }, { status: 400 });
  }
  if (!body.name) {
    return NextResponse.json({ success: false, error: "规格名称不能为空" }, { status: 400 });
  }
  if (!body.values || !Array.isArray(body.values) || body.values.length === 0) {
    return NextResponse.json({ success: false, error: "至少需要一个规格值" }, { status: 400 });
  }
  const spec = db.specs.create({
    name: body.name,
    values: body.values,
    sort: Number(body.sort ?? 0),
    status: body.status || "active",
  });
  return NextResponse.json({ success: true, data: spec });
}
