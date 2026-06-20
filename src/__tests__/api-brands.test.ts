import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { GET, POST } from "@/app/api/brands/route";
import { GET as GET_ID, PUT, DELETE } from "@/app/api/brands/[id]/route";

function resetDB() {
  (globalThis as Record<string, unknown>).__MOCK_DB__ = undefined;
}

function makeRequest(
  url: string,
  init?: { method?: string; body?: string }
): NextRequest {
  return new NextRequest(new URL(url, "http://localhost:3000"), init);
}

describe("API /api/brands", () => {
  beforeEach(() => {
    resetDB();
  });

  describe("GET /api/brands", () => {
    it("returns all brands", async () => {
      const req = makeRequest("/api/brands");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.length).toBeGreaterThan(0);
    });

    it("filters by keyword in name", async () => {
      const req = makeRequest("/api/brands?keyword=apple");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.length).toBeGreaterThan(0);
      data.data.forEach((b: { name: string }) => {
        expect(b.name.toLowerCase()).toContain("apple");
      });
    });

    it("filters by keyword in description", async () => {
      const req = makeRequest("/api/brands?keyword=美国");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.length).toBeGreaterThan(0);
    });

    it("filters by status", async () => {
      const req = makeRequest("/api/brands?status=disabled");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      data.data.forEach((b: { status: string }) => {
        expect(b.status).toBe("disabled");
      });
    });

    it("returns empty array when no match", async () => {
      const req = makeRequest("/api/brands?keyword=nonexistentbrand12345");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.length).toBe(0);
    });
  });

  describe("POST /api/brands", () => {
    it("creates a brand with valid data", async () => {
      const req = makeRequest("/api/brands", {
        method: "POST",
        body: JSON.stringify({
          name: "测试品牌",
          description: "描述",
          sort: 1,
          status: "active",
        }),
      });
      const res = await POST(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.name).toBe("测试品牌");
      expect(data.data.id).toBeDefined();
      expect(data.data.logo).toContain("dicebear");
    });

    it("returns 400 when name is missing", async () => {
      const req = makeRequest("/api/brands", {
        method: "POST",
        body: JSON.stringify({ description: "no name" }),
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
    });

    it("returns 400 for invalid JSON body", async () => {
      const req = makeRequest("/api/brands", {
        method: "POST",
        body: "not json",
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
    });

    it("uses defaults for optional fields", async () => {
      const req = makeRequest("/api/brands", {
        method: "POST",
        body: JSON.stringify({ name: "Minimal Brand" }),
      });
      const res = await POST(req);
      const data = await res.json();
      expect(data.data.description).toBe("");
      expect(data.data.sort).toBe(0);
      expect(data.data.status).toBe("active");
    });
  });

  describe("GET /api/brands/[id]", () => {
    it("returns a brand by id", async () => {
      const req = makeRequest("/api/brands/b-1");
      const res = await GET_ID(req, { params: Promise.resolve({ id: "b-1" }) });
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.id).toBe("b-1");
    });

    it("returns 404 for non-existent brand", async () => {
      const req = makeRequest("/api/brands/non-existent");
      const res = await GET_ID(req, {
        params: Promise.resolve({ id: "non-existent" }),
      });
      expect(res.status).toBe(404);
    });
  });

  describe("PUT /api/brands/[id]", () => {
    it("updates a brand", async () => {
      const req = makeRequest("/api/brands/b-1", {
        method: "PUT",
        body: JSON.stringify({ name: "Updated Apple" }),
      });
      const res = await PUT(req, { params: Promise.resolve({ id: "b-1" }) });
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.name).toBe("Updated Apple");
    });

    it("returns 404 for non-existent brand", async () => {
      const req = makeRequest("/api/brands/non-existent", {
        method: "PUT",
        body: JSON.stringify({ name: "x" }),
      });
      const res = await PUT(req, {
        params: Promise.resolve({ id: "non-existent" }),
      });
      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /api/brands/[id]", () => {
    it("deletes a brand", async () => {
      const req = makeRequest("/api/brands/b-1", { method: "DELETE" });
      const res = await DELETE(req, {
        params: Promise.resolve({ id: "b-1" }),
      });
      const data = await res.json();
      expect(data.success).toBe(true);
    });

    it("returns 404 for non-existent brand", async () => {
      const req = makeRequest("/api/brands/non-existent", { method: "DELETE" });
      const res = await DELETE(req, {
        params: Promise.resolve({ id: "non-existent" }),
      });
      expect(res.status).toBe(404);
    });
  });
});
