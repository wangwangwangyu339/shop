import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "@/app/api/orders/route";
import { GET as GET_ID, PUT } from "@/app/api/orders/[id]/route";

function resetDB() {
  (globalThis as Record<string, unknown>).__MOCK_DB__ = undefined;
}

function makeRequest(
  url: string,
  init?: { method?: string; body?: string }
): NextRequest {
  return new NextRequest(new URL(url, "http://localhost:3000"), init);
}

describe("API /api/orders", () => {
  beforeEach(() => {
    resetDB();
  });

  describe("GET /api/orders", () => {
    it("returns paginated order list", async () => {
      const req = makeRequest("/api/orders?page=1&pageSize=5");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.items.length).toBeLessThanOrEqual(5);
      expect(data.data.total).toBe(32);
      expect(data.data.page).toBe(1);
    });

    it("filters by keyword (orderNo)", async () => {
      const orders = (
        await (await GET(makeRequest("/api/orders?pageSize=100"))).json()
      ).data.items;
      const firstOrderNo = orders[0].orderNo;

      const req = makeRequest(`/api/orders?keyword=${firstOrderNo}`);
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.items.length).toBeGreaterThan(0);
    });

    it("filters by keyword (customer name)", async () => {
      const req = makeRequest("/api/orders?keyword=张明");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.items.length).toBeGreaterThan(0);
    });

    it("filters by status", async () => {
      const req = makeRequest("/api/orders?status=completed");
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      data.data.items.forEach((o: { status: string }) => {
        expect(o.status).toBe("completed");
      });
    });

    it("filters by date range", async () => {
      const today = new Date().toISOString().slice(0, 10);
      const req = makeRequest(`/api/orders?startDate=${today}&endDate=${today}`);
      const res = await GET(req);
      const data = await res.json();
      expect(data.success).toBe(true);
    });

    it("orders are sorted by createdAt descending", async () => {
      const req = makeRequest("/api/orders?pageSize=10");
      const res = await GET(req);
      const data = await res.json();
      const items = data.data.items;
      for (let i = 1; i < items.length; i++) {
        expect(
          new Date(items[i - 1].createdAt).getTime()
        ).toBeGreaterThanOrEqual(new Date(items[i].createdAt).getTime());
      }
    });

    it("handles second page pagination", async () => {
      const req1 = makeRequest("/api/orders?page=1&pageSize=5");
      const res1 = await GET(req1);
      const data1 = await res1.json();

      const req2 = makeRequest("/api/orders?page=2&pageSize=5");
      const res2 = await GET(req2);
      const data2 = await res2.json();

      expect(data1.data.items[0].id).not.toBe(data2.data.items[0].id);
    });
  });

  describe("GET /api/orders/[id]", () => {
    it("returns an order by id", async () => {
      const req = makeRequest("/api/orders/o-1");
      const res = await GET_ID(req, { params: Promise.resolve({ id: "o-1" }) });
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.id).toBe("o-1");
    });

    it("returns 404 for non-existent order", async () => {
      const req = makeRequest("/api/orders/non-existent");
      const res = await GET_ID(req, {
        params: Promise.resolve({ id: "non-existent" }),
      });
      expect(res.status).toBe(404);
    });
  });

  describe("PUT /api/orders/[id] - status flow", () => {
    it("allows pending_pay -> paid transition", async () => {
      // Find a pending_pay order
      const allOrders = (
        await (await GET(makeRequest("/api/orders?status=pending_pay&pageSize=100"))).json()
      ).data.items;
      if (allOrders.length === 0) return;

      const orderId = allOrders[0].id;
      const req = makeRequest(`/api/orders/${orderId}`, {
        method: "PUT",
        body: JSON.stringify({ status: "paid" }),
      });
      const res = await PUT(req, {
        params: Promise.resolve({ id: orderId }),
      });
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.status).toBe("paid");
    });

    it("allows pending_pay -> cancelled transition", async () => {
      const allOrders = (
        await (await GET(makeRequest("/api/orders?status=pending_pay&pageSize=100"))).json()
      ).data.items;
      if (allOrders.length === 0) return;

      const orderId = allOrders[0].id;
      const req = makeRequest(`/api/orders/${orderId}`, {
        method: "PUT",
        body: JSON.stringify({ status: "cancelled" }),
      });
      const res = await PUT(req, {
        params: Promise.resolve({ id: orderId }),
      });
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.status).toBe("cancelled");
    });

    it("rejects invalid status transition", async () => {
      // completed orders cannot go to pending_pay
      const allOrders = (
        await (await GET(makeRequest("/api/orders?status=completed&pageSize=100"))).json()
      ).data.items;
      if (allOrders.length === 0) return;

      const orderId = allOrders[0].id;
      const req = makeRequest(`/api/orders/${orderId}`, {
        method: "PUT",
        body: JSON.stringify({ status: "pending_pay" }),
      });
      const res = await PUT(req, {
        params: Promise.resolve({ id: orderId }),
      });
      expect(res.status).toBe(400);
    });

    it("returns 404 for non-existent order", async () => {
      const req = makeRequest("/api/orders/non-existent", {
        method: "PUT",
        body: JSON.stringify({ status: "paid" }),
      });
      const res = await PUT(req, {
        params: Promise.resolve({ id: "non-existent" }),
      });
      expect(res.status).toBe(404);
    });

    it("allows updating non-status fields without status flow check", async () => {
      const req = makeRequest("/api/orders/o-1", {
        method: "PUT",
        body: JSON.stringify({ remark: "备注更新" }),
      });
      const res = await PUT(req, { params: Promise.resolve({ id: "o-1" }) });
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.data.remark).toBe("备注更新");
    });
  });
});
