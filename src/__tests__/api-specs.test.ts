import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { GET, POST } from "@/app/api/specs/route";
import { GET as GET_ID, PUT, DELETE } from "@/app/api/specs/[id]/route";

function resetDB() {
  (globalThis as Record<string, unknown>).__MOCK_DB__ = undefined;
}

function makeRequest(
  url: string,
  init?: { method?: string; body?: string }
): NextRequest {
  return new NextRequest(new URL(url, "http://localhost:3000"), init);
}

describe("API /api/specs", () => {
  beforeEach(() => {
    resetDB();
  });

  describe("GET /api/specs", () => {
    it("returns all specs", async () => {
      const req = makeRequest("/api/specs");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.length).toBeGreaterThan(0);
    });

    it("filters by keyword in name", async () => {
      const req = makeRequest("/api/specs?keyword=颜色");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.length).toBeGreaterThan(0);
    });

    it("filters by keyword in values", async () => {
      const req = makeRequest("/api/specs?keyword=黑色");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.length).toBeGreaterThan(0);
    });

    it("filters by status", async () => {
      const req = makeRequest("/api/specs?status=active");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      data.data.forEach((s: { status: string }) => {
        expect(s.status).toBe("active");
      });
    });
  });

  describe("POST /api/specs", () => {
    it("creates a spec with valid data", async () => {
      const req = makeRequest("/api/specs", {
        method: "POST",
        body: JSON.stringify({
          name: "新规格",
          values: ["值1", "值2"],
          sort: 1,
          status: "active",
        }),
      });
      const res = await POST(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.name).toBe("新规格");
      expect(data.data.values).toEqual(["值1", "值2"]);
    });

    it("returns 400 when name is missing", async () => {
      const req = makeRequest("/api/specs", {
        method: "POST",
        body: JSON.stringify({ values: ["a"] }),
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
    });

    it("returns 400 when values is empty", async () => {
      const req = makeRequest("/api/specs", {
        method: "POST",
        body: JSON.stringify({ name: "Test", values: [] }),
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
    });

    it("returns 400 when values is missing", async () => {
      const req = makeRequest("/api/specs", {
        method: "POST",
        body: JSON.stringify({ name: "Test" }),
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
    });

    it("returns 400 for invalid JSON", async () => {
      const req = makeRequest("/api/specs", {
        method: "POST",
        body: "bad json",
      });
      const res = await POST(req);
      expect(res.status).toBe(400);
    });
  });

  describe("GET /api/specs/[id]", () => {
    it("returns a spec by id", async () => {
      const req = makeRequest("/api/specs/s-1");
      const res = await GET_ID(req, { params: Promise.resolve({ id: "s-1" }) });
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.id).toBe("s-1");
      expect(data.data.name).toBe("颜色");
    });

    it("returns 404 for non-existent spec", async () => {
      const req = makeRequest("/api/specs/non-existent");
      const res = await GET_ID(req, {
        params: Promise.resolve({ id: "non-existent" }),
      });
      expect(res.status).toBe(404);
    });
  });

  describe("PUT /api/specs/[id]", () => {
    it("updates a spec", async () => {
      const req = makeRequest("/api/specs/s-1", {
        method: "PUT",
        body: JSON.stringify({ name: "颜色更新" }),
      });
      const res = await PUT(req, { params: Promise.resolve({ id: "s-1" }) });
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.name).toBe("颜色更新");
    });

    it("returns 404 for non-existent spec", async () => {
      const req = makeRequest("/api/specs/non-existent", {
        method: "PUT",
        body: JSON.stringify({ name: "x" }),
      });
      const res = await PUT(req, {
        params: Promise.resolve({ id: "non-existent" }),
      });
      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /api/specs/[id]", () => {
    it("deletes a spec", async () => {
      const req = makeRequest("/api/specs/s-1", { method: "DELETE" });
      const res = await DELETE(req, {
        params: Promise.resolve({ id: "s-1" }),
      });
      const data = await res.json();
      expect(data.success).toBe(true);
    });

    it("returns 404 for non-existent spec", async () => {
      const req = makeRequest("/api/specs/non-existent", { method: "DELETE" });
      const res = await DELETE(req, {
        params: Promise.resolve({ id: "non-existent" }),
      });
      expect(res.status).toBe(404);
    });
  });
});
