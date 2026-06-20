import { NextRequest } from "next/server";
import { db, type ProductStatus } from "@/lib/mock-db";
import { ok, err, parseBodyOrError, parsePagination, paginate } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyword = (searchParams.get("keyword") || "").trim().toLowerCase();
  const categoryId = searchParams.get("categoryId") || "";
  const brandId = searchParams.get("brandId") || "";
  const status = (searchParams.get("status") || "") as ProductStatus | "";
  const minPrice = Number(searchParams.get("minPrice") || 0);
  const maxPrice = Number(searchParams.get("maxPrice") || 0);
  const { page, pageSize } = parsePagination(searchParams);

  const categoryMap = new Map(db.categories.list().map((c) => [c.id, c.name]));
  const brandMap = new Map(db.brands.list().map((b) => [b.id, b.name]));

  let list = db.products.list().map((p) => ({
    ...p,
    categoryName: categoryMap.get(p.categoryId) || "-",
    brandName: p.brandId ? brandMap.get(p.brandId) || "-" : "-",
  }));

  if (keyword) {
    list = list.filter(
      (p) => p.name.toLowerCase().includes(keyword) || p.sku.toLowerCase().includes(keyword)
    );
  }
  if (categoryId) {
    const childIds = new Set([categoryId]);
    let added = true;
    while (added) {
      added = false;
      db.categories.list().forEach((c) => {
        if (c.parentId && childIds.has(c.parentId) && !childIds.has(c.id)) {
          childIds.add(c.id);
          added = true;
        }
      });
    }
    list = list.filter((p) => childIds.has(p.categoryId));
  }
  if (brandId) {
    list = list.filter((p) => p.brandId === brandId);
  }
  if (status) {
    list = list.filter((p) => p.status === status);
  }
  if (minPrice > 0) list = list.filter((p) => p.price >= minPrice);
  if (maxPrice > 0) list = list.filter((p) => p.price <= maxPrice);

  return ok(paginate(list, page, pageSize));
}

export async function POST(req: NextRequest) {
  const result = await parseBodyOrError<{
    name?: string;
    sku?: string;
    categoryId?: string;
    brandId?: string | null;
    specs?: Array<{ specId: string; name: string; values: string[] }>;
    price?: number;
    stock?: number;
    status?: ProductStatus;
    cover?: string;
    description?: string;
  }>(req);
  if (result.error) return result.error;
  const body = result.body;
  if (!body.name) {
    return err("商品名称不能为空");
  }
  if (!body.categoryId) {
    return err("请选择类目");
  }
  const product = db.products.create({
    name: body.name,
    sku: body.sku || `SKU${Date.now().toString().slice(-6)}`,
    categoryId: body.categoryId,
    brandId: body.brandId || null,
    specs: body.specs || [],
    price: Number(body.price || 0),
    stock: Number(body.stock || 0),
    status: body.status || "on_sale",
    cover: body.cover || `https://picsum.photos/seed/${Date.now()}/240/240`,
    description: body.description || "",
  });
  return ok(product);
}
