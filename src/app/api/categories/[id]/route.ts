import { NextRequest } from "next/server";
import { db } from "@/lib/mock-db";
import { ok, err, notFound, okEmpty, resolveParams } from "@/lib/api-helpers";

const LABEL = "类目";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = await resolveParams(params);
  const cat = db.categories.find(id);
  if (!cat) return notFound(LABEL);
  return ok(cat);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = await resolveParams(params);
  const body = await req.json();
  try {
    const cat = db.categories.update(id, body);
    if (!cat) return notFound(LABEL);
    return ok(cat);
  } catch (e) {
    return err(e instanceof Error ? e.message : "更新失败");
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = await resolveParams(params);
  const removed = db.categories.remove(id);
  if (!removed) return notFound(LABEL);
  return okEmpty();
}
