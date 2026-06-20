import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { GET, POST } from "@/app/api/products/route";
import { GET as GET_ID, PUT, DELETE } from "@/app/api/products/[id]/route";

function resetDB() {
  (globalThis as Record<string, unknown>).__MOCK_DB__ = undefined;
}

function makeRequest(
  url: string,
  init?: { method?: string; body?: string }
): NextRequest {
  return new NextRequest(new URL(url, "http://localhost:3000"), init);
}

describe("API /api/products", () => {
  beforeEach(() => {
    resetDB();
  });

  describe("GET /api/products", () => {
    it("returns paginated product list", async () => {
      const req = makeRequest("/api/products?page=1&pageSize=5");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.items.length).toBeLessThanOrEqual(5);
      expect(data.data.page).toBe(1);
      expect(data.data.pageSize).toBe(5);
      expect(data.data.total).toBeGreaterThan(0);
    });

    it("filters by keyword (name)", async () => {
      const req = makeRequest("/api/products?keyword=iPhone");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      data.data.items.forEach((p: { name: string; sku: string }) => {
        const matches =
          p.name.toLowerCase().includes("iphone") ||
          p.sku.toLowerCase().includes("iphone");
        expect(matches).toBe(true);
      });
    });

    it("filters by status", async () => {
      const req = makeRequest("/api/products?status=out_of_stock");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      data.data.items.forEach((p: { status: string }) => {
        expect(p.status).toBe("out_of_stock");
      });
    });

    it("filters by brandId", async () => {
      const req = makeRequest("/api/products?brandId=b-1");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      data.data.items.forEach((p: { brandId: string }) => {
        expect(p.brandId).toBe("b-1");
      });
    });

    it("filters by categoryId including children", async () => {
      // c-2 is parent of c-2-1, c-2-2, c-2-3 and their children
      const req = makeRequest("/api/products?categoryId=c-2");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.items.length).toBeGreaterThan(0);
    });

    it("filters by price range", async () => {
      const req = makeRequest("/api/products?minPrice=1000&maxPrice=5000");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      data.data.items.forEach((p: { price: number }) => {
        expect(p.price).toBeGreaterThanOrEqual(1000);
        expect(p.price).toBeLessThanOrEqual(5000);
      });
    });

    it("enriches products with categoryName and brandName", async () => {
      const req = makeRequest("/api/products?pageSize=1");
      const res = await GET(req);
      const data = await res.json();
      expect(data.data.items[0]).toHaveProperty("categoryName");
      expect(data.data.items[0]).toHaveProperty("brandName");
    });

    it("handles pagination correctly", async () => {
      const req1 = makeRequest("/api/products?page=1&pageSize=3");
      const res1 = await GET(req1);
      const data1 = await res1.json();

      const req2 = makeRequest("/api/products?page=2&pageSize=3");
      const res2 = await GET(req2);
      const data2 = await res2.json();

      expect(data1.data.items[0].id).not.toBe(data2.data.items[0].id);
    });

    it("clamps pageSize to valid range", async () => {
      const req = makeRequest("/api/products?pageSize=200");
      const res = await GET(req);
      const data = await res.json();
      expect(data.data.pageSize).toBe(100);
    });
  });

  describe("POST /api/products", () => {
    it("creates a product with valid data", async () => {
      const req = makeRequest("/api/products", {
        method: "POST",
        body: JSON.stringify({
          name: "新商品",
          categoryId: "c-1-1-1",
          price: 100,
          stock: 10,
        }),
      });
      const res = await POST(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.name).toBe("新商品");
      expect(data.data.id).toBeDefined();
    });

    it("returns 400 when name is missing", async () => {
      const req = makeRequest("/api/products", {
        method: "POST",
        body: JSON.stringify({ categoryId: "c-1" }),
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
    });

    it("returns 400 when categoryId is missing", async () => {
      const req = makeRequest("/api/products", {
        method: "POST",
        body: JSON.stringify({ name: "Test" }),
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.error).toContain("类目");
    });

    it("returns 400 for invalid JSON body", async () => {
      const req = makeRequest("/api/products", {
        method: "POST",
        body: "invalid json",
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
    });
  });

  describe("GET /api/products/[id]", () => {
    it("returns a product by id", async () => {
      const req = makeRequest("/api/products/p-1");
      const res = await GET_ID(req, { params: Promise.resolve({ id: "p-1" }) });
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.id).toBe("p-1");
      expect(data.data.categoryName).toBeDefined();
      expect(data.data.brandName).toBeDefined();
    });

    it("returns 404 for non-existent product", async () => {
      const req = makeRequest("/api/products/non-existent");
      const res = await GET_ID(req, {
        params: Promise.resolve({ id: "non-existent" }),
      });
      expect(res.status).toBe(404);
    });
  });

  describe("PUT /api/products/[id]", () => {
    it("updates a product", async () => {
      const req = makeRequest("/api/products/p-1", {
        method: "PUT",
        body: JSON.stringify({ price: 599 }),
      });
      const res = await PUT(req, { params: Promise.resolve({ id: "p-1" }) });
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.price).toBe(599);
    });

    it("returns 404 for non-existent product", async () => {
      const req = makeRequest("/api/products/non-existent", {
        method: "PUT",
        body: JSON.stringify({ price: 100 }),
      });
      const res = await PUT(req, {
        params: Promise.resolve({ id: "non-existent" }),
      });
      expect(res.status).toBe(404);
    });

    it("returns 400 for invalid JSON body", async () => {
      const req = makeRequest("/api/products/p-1", {
        method: "PUT",
        body: "bad json",
      });
      const res = await PUT(req, { params: Promise.resolve({ id: "p-1" }) });
      expect(res.status).toBe(400);
    });
  });

  describe("DELETE /api/products/[id]", () => {
    it("deletes a product", async () => {
      const req = makeRequest("/api/products/p-1", { method: "DELETE" });
      const res = await DELETE(req, {
        params: Promise.resolve({ id: "p-1" }),
      });
      const data = await res.json();
      expect(data.success).toBe(true);
    });

    it("returns 404 for non-existent product", async () => {
      const req = makeRequest("/api/products/non-existent", {
        method: "DELETE",
      });
      const res = await DELETE(req, {
        params: Promise.resolve({ id: "non-existent" }),
      });
      expect(res.status).toBe(404);
    });
  });
});
