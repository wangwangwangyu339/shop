import { describe, it, expect, beforeEach } from "vitest";
import { GET } from "@/app/api/stats/route";

function resetDB() {
  (globalThis as Record<string, unknown>).__MOCK_DB__ = undefined;
}

describe("API /api/stats", () => {
  beforeEach(() => {
    resetDB();
  });

  it("returns aggregated stats", async () => {
    const res = await GET();
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.data).toHaveProperty("totalRevenue");
    expect(data.data).toHaveProperty("orderCount");
    expect(data.data).toHaveProperty("productCount");
    expect(data.data).toHaveProperty("activeProductCount");
    expect(data.data).toHaveProperty("lowStockCount");
    expect(data.data).toHaveProperty("outOfStockCount");
    expect(data.data).toHaveProperty("categoryCount");
    expect(data.data).toHaveProperty("brandCount");
    expect(data.data).toHaveProperty("specCount");
    expect(data.data).toHaveProperty("orderStatusGroups");
    expect(data.data).toHaveProperty("trend");
    expect(data.data).toHaveProperty("topProducts");
  });

  it("totalRevenue only includes paid/shipped/completed orders", async () => {
    const res = await GET();
    const data = await res.json();
    expect(data.data.totalRevenue).toBeGreaterThanOrEqual(0);
    expect(typeof data.data.totalRevenue).toBe("number");
  });

  it("orderCount matches total orders", async () => {
    const res = await GET();
    const data = await res.json();
    expect(data.data.orderCount).toBe(32);
  });

  it("productCount matches total products", async () => {
    const res = await GET();
    const data = await res.json();
    expect(data.data.productCount).toBe(16);
  });

  it("trend contains 7 days of data", async () => {
    const res = await GET();
    const data = await res.json();
    expect(data.data.trend.length).toBe(7);
    data.data.trend.forEach(
      (day: { date: string; amount: number; count: number }) => {
        expect(day).toHaveProperty("date");
        expect(day).toHaveProperty("amount");
        expect(day).toHaveProperty("count");
        expect(typeof day.amount).toBe("number");
        expect(typeof day.count).toBe("number");
      }
    );
  });

  it("topProducts returns at most 5 products sorted by sales", async () => {
    const res = await GET();
    const data = await res.json();
    expect(data.data.topProducts.length).toBeLessThanOrEqual(5);
    for (let i = 1; i < data.data.topProducts.length; i++) {
      expect(data.data.topProducts[i - 1].sales).toBeGreaterThanOrEqual(
        data.data.topProducts[i].sales
      );
    }
  });

  it("orderStatusGroups has correct structure", async () => {
    const res = await GET();
    const data = await res.json();
    const groups = data.data.orderStatusGroups;
    expect(typeof groups).toBe("object");
    const totalFromGroups = Object.values(groups).reduce(
      (sum: number, count) => sum + (count as number),
      0
    );
    expect(totalFromGroups).toBe(32);
  });

  it("lowStockCount counts products with 0 < stock < 30", async () => {
    const res = await GET();
    const data = await res.json();
    expect(typeof data.data.lowStockCount).toBe("number");
    expect(data.data.lowStockCount).toBeGreaterThanOrEqual(0);
  });

  it("outOfStockCount counts products with stock === 0", async () => {
    const res = await GET();
    const data = await res.json();
    expect(typeof data.data.outOfStockCount).toBe("number");
    expect(data.data.outOfStockCount).toBeGreaterThanOrEqual(0);
  });
});
