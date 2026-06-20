import { describe, it, expect, beforeEach } from "vitest";
import {
  db,
  calcLevel,
  MAX_CATEGORY_LEVEL,
  STATUS_META,
} from "@/lib/mock-db";

function resetDB() {
  // Force re-initialization by clearing the global cache
  (globalThis as Record<string, unknown>).__MOCK_DB__ = undefined;
}

describe("mock-db", () => {
  beforeEach(() => {
    resetDB();
  });

  describe("STATUS_META", () => {
    it("has correct metadata for all entity status types", () => {
      expect(STATUS_META.category.active.label).toBe("启用");
      expect(STATUS_META.category.disabled.tone).toBe("neutral");
      expect(STATUS_META.product.on_sale.tone).toBe("success");
      expect(STATUS_META.product.off_shelf.tone).toBe("neutral");
      expect(STATUS_META.product.out_of_stock.tone).toBe("warning");
      expect(STATUS_META.order.pending_pay.tone).toBe("warning");
      expect(STATUS_META.order.completed.tone).toBe("success");
      expect(STATUS_META.order.cancelled.tone).toBe("danger");
      expect(STATUS_META.brand.active.label).toBe("启用");
      expect(STATUS_META.spec.disabled.label).toBe("禁用");
    });
  });

  describe("categories", () => {
    it("list returns seeded categories", () => {
      const cats = db.categories.list();
      expect(cats.length).toBeGreaterThan(0);
      expect(cats[0]).toHaveProperty("id");
      expect(cats[0]).toHaveProperty("name");
      expect(cats[0]).toHaveProperty("level");
    });

    it("find returns a category by id", () => {
      const cat = db.categories.find("c-1");
      expect(cat).toBeDefined();
      expect(cat!.name).toBe("服饰鞋包");
      expect(cat!.level).toBe(0);
      expect(cat!.parentId).toBeNull();
    });

    it("find returns undefined for non-existent id", () => {
      const cat = db.categories.find("non-existent");
      expect(cat).toBeUndefined();
    });

    it("hasChildren returns true for parent categories", () => {
      expect(db.categories.hasChildren("c-1")).toBe(true);
      expect(db.categories.hasChildren("c-2")).toBe(true);
    });

    it("hasChildren returns false for leaf categories", () => {
      expect(db.categories.hasChildren("c-1-1-1")).toBe(false);
      expect(db.categories.hasChildren("c-2-1-1")).toBe(false);
    });

    it("create adds a top-level category", () => {
      const before = db.categories.list().length;
      const cat = db.categories.create({
        name: "测试类目",
        parentId: null,
        sort: 10,
        status: "active",
      });
      expect(cat.id).toBeDefined();
      expect(cat.name).toBe("测试类目");
      expect(cat.level).toBe(0);
      expect(cat.createdAt).toBeDefined();
      expect(db.categories.list().length).toBe(before + 1);
    });

    it("create adds a child category with correct level", () => {
      const cat = db.categories.create({
        name: "子类目",
        parentId: "c-1",
        sort: 5,
        status: "active",
      });
      expect(cat.level).toBe(1);
    });

    it("create throws when exceeding MAX_CATEGORY_LEVEL", () => {
      // c-1-1-1 is level 2, so child would be level 3 > MAX_CATEGORY_LEVEL (2)
      expect(() =>
        db.categories.create({
          name: "太深",
          parentId: "c-1-1-1",
          sort: 1,
          status: "active",
        })
      ).toThrow();
    });

    it("update modifies category fields", () => {
      const updated = db.categories.update("c-1", { name: "更新名称" });
      expect(updated).not.toBeNull();
      expect(updated!.name).toBe("更新名称");
      expect(db.categories.find("c-1")!.name).toBe("更新名称");
    });

    it("update returns null for non-existent id", () => {
      const result = db.categories.update("non-existent", { name: "x" });
      expect(result).toBeNull();
    });

    it("update throws when moving category to its own child", () => {
      // c-1 is parent of c-1-1, moving c-1 under c-1-1 is circular
      expect(() =>
        db.categories.update("c-1", { parentId: "c-1-1" })
      ).toThrow("不能将类目挂到自身或子级下");
    });

    it("update bumps children levels when parent changes", () => {
      // c-1-1 is level 1, its children (c-1-1-1, c-1-1-2, c-1-1-3) are level 2
      // Move c-1-1 to top level (parentId = null) => level 0, children => level 1
      db.categories.update("c-1-1", { parentId: null });
      const child = db.categories.find("c-1-1-1");
      expect(child!.level).toBe(1);
    });

    it("remove deletes the targeted category", () => {
      const result = db.categories.remove("c-1-1");
      expect(result).toBe(true);
      expect(db.categories.find("c-1-1")).toBeUndefined();
    });

    it("remove returns false for non-existent id", () => {
      expect(db.categories.remove("non-existent")).toBe(false);
    });
  });

  describe("calcLevel", () => {
    it("returns 0 for null parentId", () => {
      expect(calcLevel(null)).toBe(0);
    });

    it("returns 0 for non-existent parentId", () => {
      expect(calcLevel("non-existent")).toBe(0);
    });

    it("returns parent level + 1 for valid parentId", () => {
      // c-1 is level 0, so child level is 1
      expect(calcLevel("c-1")).toBe(1);
      // c-1-1 is level 1, so child level is 2
      expect(calcLevel("c-1-1")).toBe(2);
    });
  });

  describe("brands", () => {
    it("list returns seeded brands", () => {
      const brands = db.brands.list();
      expect(brands.length).toBeGreaterThan(0);
      expect(brands[0]).toHaveProperty("id");
      expect(brands[0]).toHaveProperty("name");
      expect(brands[0]).toHaveProperty("logo");
    });

    it("find returns a brand by id", () => {
      const brand = db.brands.find("b-1");
      expect(brand).toBeDefined();
      expect(brand!.name).toBe("Apple / 苹果");
    });

    it("find returns undefined for non-existent id", () => {
      expect(db.brands.find("non-existent")).toBeUndefined();
    });

    it("create adds a brand", () => {
      const before = db.brands.list().length;
      const brand = db.brands.create({
        name: "新品牌",
        logo: "https://example.com/logo.png",
        description: "新品牌描述",
        sort: 20,
        status: "active",
      });
      expect(brand.id).toBeDefined();
      expect(brand.name).toBe("新品牌");
      expect(brand.createdAt).toBeDefined();
      expect(db.brands.list().length).toBe(before + 1);
    });

    it("update modifies brand fields", () => {
      const updated = db.brands.update("b-1", { name: "Apple Updated" });
      expect(updated).not.toBeNull();
      expect(updated!.name).toBe("Apple Updated");
    });

    it("update returns null for non-existent id", () => {
      expect(db.brands.update("non-existent", { name: "x" })).toBeNull();
    });

    it("remove deletes a brand", () => {
      const before = db.brands.list().length;
      expect(db.brands.remove("b-1")).toBe(true);
      expect(db.brands.find("b-1")).toBeUndefined();
      expect(db.brands.list().length).toBe(before - 1);
    });

    it("remove returns false for non-existent id", () => {
      expect(db.brands.remove("non-existent")).toBe(false);
    });
  });

  describe("specs", () => {
    it("list returns seeded specs", () => {
      const specs = db.specs.list();
      expect(specs.length).toBeGreaterThan(0);
      expect(specs[0]).toHaveProperty("values");
      expect(Array.isArray(specs[0].values)).toBe(true);
    });

    it("find returns a spec by id", () => {
      const spec = db.specs.find("s-1");
      expect(spec).toBeDefined();
      expect(spec!.name).toBe("颜色");
      expect(spec!.values).toContain("黑色");
    });

    it("find returns undefined for non-existent id", () => {
      expect(db.specs.find("non-existent")).toBeUndefined();
    });

    it("create adds a spec", () => {
      const before = db.specs.list().length;
      const spec = db.specs.create({
        name: "重量",
        values: ["100g", "200g", "500g"],
        sort: 10,
        status: "active",
      });
      expect(spec.id).toBeDefined();
      expect(spec.name).toBe("重量");
      expect(spec.values).toEqual(["100g", "200g", "500g"]);
      expect(db.specs.list().length).toBe(before + 1);
    });

    it("update modifies spec fields", () => {
      const updated = db.specs.update("s-1", {
        values: ["黑色", "白色", "灰色", "红色", "蓝色", "绿色", "紫色"],
      });
      expect(updated).not.toBeNull();
      expect(updated!.values).toContain("紫色");
    });

    it("update returns null for non-existent id", () => {
      expect(db.specs.update("non-existent", { name: "x" })).toBeNull();
    });

    it("remove deletes a spec", () => {
      const before = db.specs.list().length;
      expect(db.specs.remove("s-1")).toBe(true);
      expect(db.specs.find("s-1")).toBeUndefined();
      expect(db.specs.list().length).toBe(before - 1);
    });

    it("remove returns false for non-existent id", () => {
      expect(db.specs.remove("non-existent")).toBe(false);
    });
  });

  describe("products", () => {
    it("list returns seeded products", () => {
      const products = db.products.list();
      expect(products.length).toBeGreaterThan(0);
      expect(products[0]).toHaveProperty("sku");
      expect(products[0]).toHaveProperty("price");
      expect(products[0]).toHaveProperty("stock");
    });

    it("find returns a product by id", () => {
      const product = db.products.find("p-1");
      expect(product).toBeDefined();
      expect(product!.name).toBe("经典白衬衫 商务通勤");
      expect(product!.price).toBe(299);
    });

    it("find returns undefined for non-existent id", () => {
      expect(db.products.find("non-existent")).toBeUndefined();
    });

    it("create adds a product with auto-generated fields", () => {
      const before = db.products.list().length;
      const product = db.products.create({
        name: "测试商品",
        sku: "TEST001",
        categoryId: "c-1-1-1",
        brandId: "b-1",
        specs: [{ specId: "s-1", name: "颜色", values: ["红色"] }],
        price: 199,
        stock: 50,
        status: "on_sale",
        cover: "https://example.com/cover.jpg",
        description: "测试描述",
      });
      expect(product.id).toBeDefined();
      expect(product.sales).toBe(0);
      expect(product.createdAt).toBeDefined();
      expect(product.updatedAt).toBeDefined();
      expect(db.products.list().length).toBe(before + 1);
    });

    it("update modifies product fields and updates updatedAt", () => {
      const before = db.products.find("p-1")!.updatedAt;
      const updated = db.products.update("p-1", { price: 399, stock: 200 });
      expect(updated).not.toBeNull();
      expect(updated!.price).toBe(399);
      expect(updated!.stock).toBe(200);
      expect(updated!.updatedAt).not.toBe(before);
    });

    it("update returns null for non-existent id", () => {
      expect(db.products.update("non-existent", { price: 1 })).toBeNull();
    });

    it("remove deletes a product", () => {
      const before = db.products.list().length;
      expect(db.products.remove("p-1")).toBe(true);
      expect(db.products.find("p-1")).toBeUndefined();
      expect(db.products.list().length).toBe(before - 1);
    });

    it("remove returns false for non-existent id", () => {
      expect(db.products.remove("non-existent")).toBe(false);
    });
  });

  describe("orders", () => {
    it("list returns seeded orders", () => {
      const orders = db.orders.list();
      expect(orders.length).toBe(32);
      expect(orders[0]).toHaveProperty("orderNo");
      expect(orders[0]).toHaveProperty("items");
      expect(orders[0]).toHaveProperty("totalAmount");
    });

    it("find returns an order by id", () => {
      const order = db.orders.find("o-1");
      expect(order).toBeDefined();
      expect(order!.customer).toBeDefined();
      expect(order!.items.length).toBeGreaterThan(0);
    });

    it("find returns undefined for non-existent id", () => {
      expect(db.orders.find("non-existent")).toBeUndefined();
    });

    it("update modifies order fields", () => {
      const updated = db.orders.update("o-1", { remark: "测试备注" });
      expect(updated).not.toBeNull();
      expect(updated!.remark).toBe("测试备注");
    });

    it("update returns null for non-existent id", () => {
      expect(db.orders.update("non-existent", { remark: "x" })).toBeNull();
    });

    it("orders have correct structure with items", () => {
      const order = db.orders.find("o-1")!;
      const item = order.items[0];
      expect(item).toHaveProperty("productId");
      expect(item).toHaveProperty("productName");
      expect(item).toHaveProperty("sku");
      expect(item).toHaveProperty("price");
      expect(item).toHaveProperty("quantity");
    });

    it("order totalAmount matches sum of items", () => {
      const order = db.orders.find("o-1")!;
      const expectedTotal = order.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      expect(order.totalAmount).toBe(expectedTotal);
    });
  });

  describe("MAX_CATEGORY_LEVEL", () => {
    it("is set to 2 for a 3-level hierarchy", () => {
      expect(MAX_CATEGORY_LEVEL).toBe(2);
    });
  });

  describe("getDB initialization and HMR compat", () => {
    it("initializes all collections on first access", () => {
      expect(db.categories.list().length).toBeGreaterThan(0);
      expect(db.brands.list().length).toBeGreaterThan(0);
      expect(db.specs.list().length).toBeGreaterThan(0);
      expect(db.products.list().length).toBeGreaterThan(0);
      expect(db.orders.list().length).toBeGreaterThan(0);
    });

    it("fills missing collections in partial HMR cache", () => {
      // Simulate partial HMR cache with only categories
      (globalThis as Record<string, unknown>).__MOCK_DB__ = {
        categories: db.categories.list(),
      };
      // Accessing db should fill in missing collections
      expect(db.brands.list().length).toBeGreaterThan(0);
      expect(db.specs.list().length).toBeGreaterThan(0);
      expect(db.products.list().length).toBeGreaterThan(0);
      expect(db.orders.list().length).toBeGreaterThan(0);
    });
  });
});
