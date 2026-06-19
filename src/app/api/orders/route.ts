import { NextRequest, NextResponse } from "next/server";
import { db, type OrderStatus } from "@/lib/mock-db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyword = (searchParams.get("keyword") || "").trim().toLowerCase();
  const status = (searchParams.get("status") || "") as OrderStatus | "";
  const startDate = searchParams.get("startDate") || "";
  const endDate = searchParams.get("endDate") || "";
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") || 10)));

  let list = db.orders.list();

  if (keyword) {
    list = list.filter(
      (o) =>
        o.orderNo.toLowerCase().includes(keyword) ||
        o.customer.toLowerCase().includes(keyword) ||
        o.phone.toLowerCase().includes(keyword)
    );
  }
  if (status) list = list.filter((o) => o.status === status);
  if (startDate) {
    const t = new Date(startDate).getTime();
    list = list.filter((o) => new Date(o.createdAt).getTime() >= t);
  }
  if (endDate) {
    const t = new Date(`${endDate}T23:59:59`).getTime();
    list = list.filter((o) => new Date(o.createdAt).getTime() <= t);
  }

  // 按创建时间倒序
  list = [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const total = list.length;
  const start = (page - 1) * pageSize;
  const items = list.slice(start, start + pageSize);

  return NextResponse.json({
    success: true,
    data: { items, total, page, pageSize },
  });
}
