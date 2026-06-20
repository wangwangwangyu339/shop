import { NextRequest } from "next/server";
import { db, type OrderStatus } from "@/lib/mock-db";
import { ok, err, notFound, resolveParams } from "@/lib/api-helpers";

const LABEL = "订单";

const FLOW: Record<OrderStatus, OrderStatus[]> = {
  pending_pay: ["paid", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["completed"],
  completed: [],
  cancelled: [],
};

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = await resolveParams(params);
  const o = db.orders.find(id);
  if (!o) return notFound(LABEL);
  return ok(o);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = await resolveParams(params);
  const body = await req.json();
  const current = db.orders.find(id);
  if (!current) return notFound(LABEL);

  if (body.status && body.status !== current.status) {
    const allowed = FLOW[current.status];
    if (!allowed.includes(body.status as OrderStatus)) {
      return err(`订单状态 ${current.status} 不可变更为 ${body.status}`);
    }
  }

  const o = db.orders.update(id, body);
  return ok(o);
}
