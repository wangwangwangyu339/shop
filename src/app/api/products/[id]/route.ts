import { NextRequest } from "next/server";
import { db, type ProductStatus } from "@/lib/mock-db";
import { ok, notFound, okEmpty, parseBodyOrError, resolveParams } from "@/lib/api-helpers";

const LABEL = "商品";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = await resolveParams(params);
  const p = db.products.find(id);
  if (!p) return notFound(LABEL);
  const category = db.categories.find(p.categoryId);
  const brand = p.brandId ? db.brands.find(p.brandId) : null;
  return ok({
    ...p,
    categoryName: category?.name || "-",
    brandName: brand?.name || "-",
  });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = await resolveParams(params);
  const result = await parseBodyOrError<Partial<{
    name: string;
    sku: string;
    categoryId: string;
    brandId: string | null;
    specs: Array<{ specId: string; name: string; values: string[] }>;
    price: number;
    stock: number;
    status: ProductStatus;
    cover: string;
    description: string;
  }>>(req);
  if (result.error) return result.error;
  const p = db.products.update(id, result.body);
  if (!p) return notFound(LABEL);
  return ok(p);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = await resolveParams(params);
  const removed = db.products.remove(id);
  if (!removed) return notFound(LABEL);
  return okEmpty();
}
