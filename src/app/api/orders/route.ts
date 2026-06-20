import { NextRequest } from "next/server";
import { db, type OrderStatus } from "@/lib/mock-db";
import { ok, parsePagination, paginate } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyword = (searchParams.get("keyword") || "").trim().toLowerCase();
  const status = (searchParams.get("status") || "") as OrderStatus | "";
  const startDate = searchParams.get("startDate") || "";
  const endDate = searchParams.get("endDate") || "";
  const { page, pageSize } = parsePagination(searchParams);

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

  list = [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return ok(paginate(list, page, pageSize));
}
