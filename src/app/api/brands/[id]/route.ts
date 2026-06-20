import { NextRequest } from "next/server";
import { db } from "@/lib/mock-db";
import { ok, notFound, okEmpty, resolveParams } from "@/lib/api-helpers";

const LABEL = "品牌";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = await resolveParams(params);
  const b = db.brands.find(id);
  if (!b) return notFound(LABEL);
  return ok(b);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = await resolveParams(params);
  const body = await req.json();
  const b = db.brands.update(id, body);
  if (!b) return notFound(LABEL);
  return ok(b);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = await resolveParams(params);
  const removed = db.brands.remove(id);
  if (!removed) return notFound(LABEL);
  return okEmpty();
}
