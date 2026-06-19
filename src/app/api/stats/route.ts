import { NextResponse } from "next/server";
import { db } from "@/lib/mock-db";

export async function GET() {
  const products = db.products.list();
  const orders = db.orders.list();
  const categories = db.categories.list();

  const totalRevenue = orders
    .filter((o) => o.status !== "pending_pay" && o.status !== "cancelled")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const orderCount = orders.length;
  const productCount = products.length;
  const activeProductCount = products.filter((p) => p.status === "on_sale").length;
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock < 30).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  // 按状态分组
  const orderStatusGroups = orders.reduce<Record<string, number>>((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  // 最近 7 天订单趋势（按天）
  const days: Array<{ date: string; amount: number; count: number }> = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = `${d.getMonth() + 1}/${d.getDate()}`;
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const dayEnd = dayStart + 86400000;
    const dayOrders = orders.filter((o) => {
      const t = new Date(o.createdAt).getTime();
      return t >= dayStart && t < dayEnd;
    });
    days.push({
      date: dateStr,
      amount: dayOrders
        .filter((o) => o.status !== "pending_pay" && o.status !== "cancelled")
        .reduce((s, o) => s + o.totalAmount, 0),
      count: dayOrders.length,
    });
  }

  // 热销 TOP 5
  const topProducts = [...products]
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5)
    .map((p) => ({ id: p.id, name: p.name, sales: p.sales, stock: p.stock, cover: p.cover }));

  // 最新订单 5 条
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)
    .map((o) => ({
      id: o.id,
      orderNo: o.orderNo,
      customer: o.customer,
      totalAmount: o.totalAmount,
      status: o.status,
      createdAt: o.createdAt,
    }));

  return NextResponse.json({
    success: true,
    data: {
      totalRevenue,
      orderCount,
      productCount,
      activeProductCount,
      lowStockCount,
      outOfStockCount,
      categoryCount: categories.length,
      orderStatusGroups,
      trend: days,
      topProducts,
      recentOrders,
    },
  });
}
