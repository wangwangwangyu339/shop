import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { GET, POST } from "@/app/api/categories/route";
import { GET as GET_ID, PUT, DELETE } from "@/app/api/categories/[id]/route";

function resetDB() {
  (globalThis as Record<string, unknown>).__MOCK_DB__ = undefined;
}

function makeRequest(
  url: string,
  init?: { method?: string; body?: string }
): NextRequest {
  return new NextRequest(new URL(url, "http://localhost:3000"), init);
}

describe("API /api/categories", () => {
  beforeEach(() => {
    resetDB();
  });

  describe("GET /api/categories", () => {
    it("returns all categories", async () => {
      const req = makeRequest("/api/categories");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.length).toBeGreaterThan(0);
    });

    it("filters by keyword", async () => {
      const req = makeRequest("/api/categories?keyword=男装");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.length).toBeGreaterThan(0);
      data.data.forEach((c: { name: string }) => {
        expect(c.name.toLowerCase()).toContain("男装");
      });
    });

    it("filters by status", async () => {
      const req = makeRequest("/api/categories?status=disabled");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      data.data.forEach((c: { status: string }) => {
        expect(c.status).toBe("disabled");
      });
    });

    it("filters by parentId", async () => {
      const req = makeRequest("/api/categories?parentId=c-1");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      data.data.forEach((c: { parentId: string }) => {
        expect(c.parentId).toBe("c-1");
      });
    });
  });

  describe("POST /api/categories", () => {
    it("creates a category with valid data", async () => {
      const req = makeRequest("/api/categories", {
        method: "POST",
        body: JSON.stringify({
          name: "新类目",
          parentId: null,
          sort: 10,
          status: "active",
        }),
      });
      const res = await POST(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.name).toBe("新类目");
      expect(data.data.level).toBe(0);
    });

    it("returns 400 when name is missing", async () => {
      const req = makeRequest("/api/categories", {
        method: "POST",
        body: JSON.stringify({ parentId: null }),
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
    });

    it("returns 400 when exceeding max level", async () => {
      const req = makeRequest("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name: "太深", parentId: "c-1-1-1" }),
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
    });

    it("returns 400 for invalid JSON", async () => {
      const req = makeRequest("/api/categories", {
        method: "POST",
        body: "bad",
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
    });
  });

  describe("GET /api/categories/[id]", () => {
    it("returns a category by id", async () => {
      const req = makeRequest("/api/categories/c-1");
      const res = await GET_ID(req, { params: Promise.resolve({ id: "c-1" }) });
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.id).toBe("c-1");
      expect(data.data.name).toBe("服饰鞋包");
    });

    it("returns 404 for non-existent category", async () => {
      const req = makeRequest("/api/categories/non-existent");
      const res = await GET_ID(req, {
        params: Promise.resolve({ id: "non-existent" }),
      });
      expect(res.status).toBe(404);
    });
  });

  describe("PUT /api/categories/[id]", () => {
    it("updates a category", async () => {
      const req = makeRequest("/api/categories/c-1", {
        method: "PUT",
        body: JSON.stringify({ name: "更新类目" }),
      });
      const res = await PUT(req, { params: Promise.resolve({ id: "c-1" }) });
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.name).toBe("更新类目");
    });

    it("returns 404 for non-existent category", async () => {
      const req = makeRequest("/api/categories/non-existent", {
        method: "PUT",
        body: JSON.stringify({ name: "x" }),
      });
      const res = await PUT(req, {
        params: Promise.resolve({ id: "non-existent" }),
      });
      expect(res.status).toBe(404);
    });

    it("returns 400 for circular reference", async () => {
      const req = makeRequest("/api/categories/c-1", {
        method: "PUT",
        body: JSON.stringify({ parentId: "c-1-1" }),
      });
      const res = await PUT(req, { params: Promise.resolve({ id: "c-1" }) });
      expect(res.status).toBe(400);
    });
  });

  describe("DELETE /api/categories/[id]", () => {
    it("deletes a category", async () => {
      const req = makeRequest("/api/categories/c-5", { method: "DELETE" });
      const res = await DELETE(req, {
        params: Promise.resolve({ id: "c-5" }),
      });
      const data = await res.json();
      expect(data.success).toBe(true);
    });

    it("returns 404 for non-existent category", async () => {
      const req = makeRequest("/api/categories/non-existent", {
        method: "DELETE",
      });
      const res = await DELETE(req, {
        params: Promise.resolve({ id: "non-existent" }),
      });
      expect(res.status).toBe(404);
    });
  });
});
