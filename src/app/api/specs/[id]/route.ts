import { NextRequest } from "next/server";
import { db } from "@/lib/mock-db";
import { ok, notFound, okEmpty, resolveParams } from "@/lib/api-helpers";

const LABEL = "规格";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = await resolveParams(params);
  const s = db.specs.find(id);
  if (!s) return notFound(LABEL);
  return ok(s);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = await resolveParams(params);
  const body = await req.json();
  const s = db.specs.update(id, body);
  if (!s) return notFound(LABEL);
  return ok(s);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = await resolveParams(params);
  const removed = db.specs.remove(id);
  if (!removed) return notFound(LABEL);
  return okEmpty();
}
