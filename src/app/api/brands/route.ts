import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyword = (searchParams.get("keyword") || "").trim().toLowerCase();
  const status = searchParams.get("status") || "";

  let list = db.brands.list();
  if (keyword) {
    list = list.filter((b) => b.name.toLowerCase().includes(keyword) || b.description.toLowerCase().includes(keyword));
  }
  if (status) {
    list = list.filter((b) => b.status === status);
  }
  return NextResponse.json({ success: true, data: list });
}

export async function POST(req: NextRequest) {
  let body: { name?: string; logo?: string; description?: string; sort?: number; status?: "active" | "disabled" };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "请求体格式错误" }, { status: 400 });
  }
  if (!body.name) {
    return NextResponse.json({ success: false, error: "品牌名称不能为空" }, { status: 400 });
  }
  const brand = db.brands.create({
    name: body.name,
    logo: body.logo || `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(body.name)}`,
    description: body.description || "",
    sort: Number(body.sort ?? 0),
    status: body.status || "active",
  });
  return NextResponse.json({ success: true, data: brand });
}
