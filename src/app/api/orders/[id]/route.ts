import { NextRequest, NextResponse } from "next/server";
import { db, type OrderStatus } from "@/lib/mock-db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = db.orders.find(id);
  if (!o) return NextResponse.json({ success: false, error: "订单不存在" }, { status: 404 });
  return NextResponse.json({ success: true, data: o });
}

const FLOW: Record<OrderStatus, OrderStatus[]> = {
  pending_pay: ["paid", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["completed"],
  completed: [],
  cancelled: [],
};

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "请求体格式错误" }, { status: 400 });
  }
  const current = db.orders.find(id);
  if (!current) return NextResponse.json({ success: false, error: "订单不存在" }, { status: 404 });

  const allowed: Record<string, unknown> = {};
  if (typeof body.remark === "string") allowed.remark = body.remark.slice(0, 2000);

  if (typeof body.status === "string" && body.status !== current.status) {
    const validTransitions = FLOW[current.status];
    if (!validTransitions.includes(body.status as OrderStatus)) {
      return NextResponse.json(
        { success: false, error: `订单状态 ${current.status} 不可变更为 ${body.status}` },
        { status: 400 }
      );
    }
    allowed.status = body.status;
    if (body.status === "paid") {
      allowed.paidAt = new Date().toISOString();
    }
  }

  if (Object.keys(allowed).length === 0) {
    return NextResponse.json({ success: false, error: "无有效更新字段" }, { status: 400 });
  }

  const o = db.orders.update(id, allowed);
  return NextResponse.json({ success: true, data: o });
}
