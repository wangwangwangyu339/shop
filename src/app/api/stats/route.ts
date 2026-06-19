import { NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function GET() {
  const products = db.products.list();
  const orders = db.orders.list();
  const categories = db.categories.list();
  const brands = db.brands.list();
  const specs = db.specs.list();

  const totalRevenue = orders
    .filter((o) => o.status === "paid" || o.status === "shipped" || o.status === "completed")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock < 30).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  const orderStatusGroups = orders.reduce<Record<string, number>>((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  // 7-day trend
  const trend: { date: string; amount: number; count: number }[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const dayOrders = orders.filter((o) => o.createdAt.startsWith(key));
    const amount = dayOrders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + o.totalAmount, 0);
    trend.push({
      date: `${d.getMonth() + 1}/${d.getDate()}`,
      amount,
      count: dayOrders.length,
    });
  }

  const topProducts = [...products]
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5)
    .map((p) => ({ id: p.id, name: p.name, sales: p.sales, stock: p.stock, cover: p.cover }));

  return NextResponse.json({
    success: true,
    data: {
      totalRevenue,
      orderCount: orders.length,
      productCount: products.length,
      activeProductCount: products.filter((p) => p.status === "on_sale").length,
      lowStockCount,
      outOfStockCount,
      categoryCount: categories.length,
      brandCount: brands.length,
      specCount: specs.length,
      orderStatusGroups,
      trend,
      topProducts,
    },
  });
}
