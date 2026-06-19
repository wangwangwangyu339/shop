/**
 * Mock 数据层 - 模拟后端数据库
 * 在 Node 进程内维护一份 in-memory 数据，用于 API 路由读写
 * 注意：开发模式下 Next.js 可能会重新执行模块，这里用 globalThis 缓存避免 HMR 重置
 */

export type CategoryStatus = "active" | "disabled";
export type ProductStatus = "on_sale" | "off_shelf" | "out_of_stock";
export type OrderStatus = "pending_pay" | "paid" | "shipped" | "completed" | "cancelled";

export interface Category {
  id: string;
  name: string;
  parentId: string | null;
  sort: number;
  status: CategoryStatus;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  categoryName?: string;
  price: number;
  stock: number;
  sales: number;
  status: ProductStatus;
  cover: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNo: string;
  customer: string;
  phone: string;
  address: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  paidAt: string | null;
  remark?: string;
}

interface MockDB {
  categories: Category[];
  products: Product[];
  orders: Order[];
}

declare global {
  // eslint-disable-next-line no-var
  var __MOCK_DB__: MockDB | undefined;
}

function buildCategories(): Category[] {
  const base = Date.now();
  return [
    { id: "c-1", name: "服饰鞋包", parentId: null, sort: 1, status: "active", createdAt: new Date(base - 86400000 * 90).toISOString() },
    { id: "c-1-1", name: "男装", parentId: "c-1", sort: 1, status: "active", createdAt: new Date(base - 86400000 * 80).toISOString() },
    { id: "c-1-2", name: "女装", parentId: "c-1", sort: 2, status: "active", createdAt: new Date(base - 86400000 * 80).toISOString() },
    { id: "c-1-3", name: "运动鞋", parentId: "c-1", sort: 3, status: "active", createdAt: new Date(base - 86400000 * 75).toISOString() },
    { id: "c-2", name: "数码家电", parentId: null, sort: 2, status: "active", createdAt: new Date(base - 86400000 * 85).toISOString() },
    { id: "c-2-1", name: "手机", parentId: "c-2", sort: 1, status: "active", createdAt: new Date(base - 86400000 * 70).toISOString() },
    { id: "c-2-2", name: "笔记本", parentId: "c-2", sort: 2, status: "active", createdAt: new Date(base - 86400000 * 70).toISOString() },
    { id: "c-2-3", name: "小家电", parentId: "c-2", sort: 3, status: "active", createdAt: new Date(base - 86400000 * 60).toISOString() },
    { id: "c-3", name: "美妆个护", parentId: null, sort: 3, status: "active", createdAt: new Date(base - 86400000 * 60).toISOString() },
    { id: "c-3-1", name: "护肤", parentId: "c-3", sort: 1, status: "active", createdAt: new Date(base - 86400000 * 55).toISOString() },
    { id: "c-3-2", name: "彩妆", parentId: "c-3", sort: 2, status: "active", createdAt: new Date(base - 86400000 * 55).toISOString() },
    { id: "c-4", name: "食品生鲜", parentId: null, sort: 4, status: "active", createdAt: new Date(base - 86400000 * 50).toISOString() },
    { id: "c-5", name: "家居日用", parentId: null, sort: 5, status: "disabled", createdAt: new Date(base - 86400000 * 40).toISOString() },
  ];
}

function buildProducts(): Product[] {
  const base = Date.now();
  const samples: Array<Omit<Product, "id" | "createdAt" | "updatedAt" | "sku" | "cover">> = [
    { name: "经典白衬衫 商务通勤", categoryId: "c-1-1", price: 299, stock: 120, sales: 532, status: "on_sale", description: "100% 精梳棉，免烫工艺" },
    { name: "修身西装外套 男士", categoryId: "c-1-1", price: 899, stock: 56, sales: 234, status: "on_sale", description: "意大利面料，立体剪裁" },
    { name: "印花连衣裙 春夏新款", categoryId: "c-1-2", price: 459, stock: 200, sales: 1280, status: "on_sale", description: "雪纺面料，法式碎花" },
    { name: "高腰牛仔短裤", categoryId: "c-1-2", price: 199, stock: 350, sales: 980, status: "on_sale", description: "弹力修身，夏季必备" },
    { name: "专业跑步鞋 男款", categoryId: "c-1-3", price: 699, stock: 88, sales: 412, status: "on_sale", description: "透气网面，缓震回弹" },
    { name: "复古板鞋 街头潮流", categoryId: "c-1-3", price: 549, stock: 0, sales: 765, status: "out_of_stock", description: "硫化帆布，百搭经典" },
    { name: "iPhone 15 Pro 256GB", categoryId: "c-2-1", price: 8999, stock: 42, sales: 156, status: "on_sale", description: "钛金属机身，A17 Pro 芯片" },
    { name: "华为 Mate 60 Pro", categoryId: "c-2-1", price: 6999, stock: 18, sales: 289, status: "on_sale", description: "麒麟 9000S，鸿蒙 4.0" },
    { name: "MacBook Air 13 M3", categoryId: "c-2-2", price: 9999, stock: 25, sales: 98, status: "on_sale", description: "8 核 CPU，16GB 统一内存" },
    { name: "ThinkPad X1 Carbon", categoryId: "c-2-2", price: 12999, stock: 12, sales: 67, status: "on_sale", description: "商务旗舰，碳纤维机身" },
    { name: "戴森 V12 吸尘器", categoryId: "c-2-3", price: 3990, stock: 0, sales: 145, status: "out_of_stock", description: "激光显尘，强劲吸力" },
    { name: "美的电饭煲 智能款", categoryId: "c-2-3", price: 599, stock: 200, sales: 678, status: "off_shelf", description: "IH 加热，24h 预约" },
    { name: "兰蔻小黑瓶精华 50ml", categoryId: "c-3-1", price: 1280, stock: 88, sales: 432, status: "on_sale", description: "修护肌底，抗老精华" },
    { name: "雅诗兰黛小棕瓶", categoryId: "c-3-1", price: 980, stock: 65, sales: 521, status: "on_sale", description: "夜间修护，DNA 修护酶" },
    { name: "YSL 圣罗兰 限定口红", categoryId: "c-3-2", price: 320, stock: 150, sales: 890, status: "on_sale", description: "丝绒质地，持久显色" },
    { name: "阿玛尼 405 唇釉", categoryId: "c-3-2", price: 310, stock: 80, sales: 612, status: "on_sale", description: "烂番茄色，丝绒哑光" },
  ];

  return samples.map((s, i) => ({
    ...s,
    id: `p-${i + 1}`,
    sku: `SKU${String(10000 + i + 1).padStart(5, "0")}`,
    cover: `https://picsum.photos/seed/prod${i + 1}/240/240`,
    createdAt: new Date(base - 86400000 * (30 + i)).toISOString(),
    updatedAt: new Date(base - 86400000 * Math.floor(Math.random() * 10)).toISOString(),
  }));
}

function buildOrders(): Order[] {
  const base = Date.now();
  const customers = [
    { name: "张明", phone: "138****1234", address: "上海市浦东新区世纪大道 100 号" },
    { name: "李雪", phone: "139****5678", address: "北京市朝阳区建国路 88 号" },
    { name: "王芳", phone: "136****9012", address: "广州市天河区珠江新城 50 号" },
    { name: "陈伟", phone: "135****3456", address: "深圳市南山区科技园路 18 号" },
    { name: "刘洋", phone: "137****7890", address: "杭州市西湖区文三路 200 号" },
    { name: "赵敏", phone: "158****2345", address: "成都市武侯区天府大道 500 号" },
    { name: "孙磊", phone: "159****6789", address: "南京市鼓楼区中山路 88 号" },
    { name: "周婷", phone: "188****0123", address: "武汉市江汉区解放大道 168 号" },
  ];

  const statuses: OrderStatus[] = ["pending_pay", "paid", "shipped", "completed", "cancelled"];

  const orders: Order[] = [];
  for (let i = 0; i < 32; i++) {
    const customer = customers[i % customers.length];
    const status = statuses[i % statuses.length];
    const itemCount = (i % 3) + 1;
    const items: OrderItem[] = [];
    let total = 0;
    for (let j = 0; j < itemCount; j++) {
      const price = 100 + ((i + j) % 8) * 200;
      const quantity = (i + j) % 4 + 1;
      items.push({
        productId: `p-${((i + j) % 16) + 1}`,
        productName: ["经典白衬衫 商务通勤", "印花连衣裙 春夏新款", "iPhone 15 Pro 256GB", "MacBook Air 13 M3", "戴森 V12 吸尘器", "兰蔻小黑瓶精华 50ml", "YSL 圣罗兰 限定口红", "专业跑步鞋 男款"][(i + j) % 8],
        sku: `SKU${String(10001 + ((i + j) % 16)).padStart(5, "0")}`,
        price,
        quantity,
      });
      total += price * quantity;
    }
    const createdAt = new Date(base - 86400000 * (i % 30) - 3600000 * (i % 12)).toISOString();
    orders.push({
      id: `o-${i + 1}`,
      orderNo: `SO${new Date(createdAt).getFullYear()}${String(new Date(createdAt).getMonth() + 1).padStart(2, "0")}${String(new Date(createdAt).getDate()).padStart(2, "0")}${String(1000 + i).padStart(4, "0")}`,
      customer: customer.name,
      phone: customer.phone,
      address: customer.address,
      items,
      totalAmount: total,
      status,
      createdAt,
      paidAt: status === "pending_pay" || status === "cancelled" ? null : new Date(new Date(createdAt).getTime() + 1800000).toISOString(),
      remark: i % 5 === 0 ? "请尽快发货" : undefined,
    });
  }
  return orders;
}

function getDB(): MockDB {
  if (!globalThis.__MOCK_DB__) {
    globalThis.__MOCK_DB__ = {
      categories: buildCategories(),
      products: buildProducts(),
      orders: buildOrders(),
    };
  }
  return globalThis.__MOCK_DB__;
}

export const db = {
  categories: {
    list: () => getDB().categories,
    find: (id: string) => getDB().categories.find((c) => c.id === id),
    create: (data: Omit<Category, "id" | "createdAt">) => {
      const cat: Category = {
        ...data,
        id: `c-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      getDB().categories.push(cat);
      return cat;
    },
    update: (id: string, data: Partial<Category>) => {
      const idx = getDB().categories.findIndex((c) => c.id === id);
      if (idx === -1) return null;
      getDB().categories[idx] = { ...getDB().categories[idx], ...data };
      return getDB().categories[idx];
    },
    remove: (id: string) => {
      const idx = getDB().categories.findIndex((c) => c.id === id);
      if (idx === -1) return false;
      getDB().categories.splice(idx, 1);
      // 级联删除子类目
      getDB().categories = getDB().categories.filter((c) => c.parentId !== id);
      return true;
    },
  },
  products: {
    list: () => getDB().products,
    find: (id: string) => getDB().products.find((p) => p.id === id),
    create: (data: Omit<Product, "id" | "createdAt" | "updatedAt" | "sales">) => {
      const p: Product = {
        ...data,
        id: `p-${Date.now()}`,
        sales: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      getDB().products.push(p);
      return p;
    },
    update: (id: string, data: Partial<Product>) => {
      const idx = getDB().products.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      getDB().products[idx] = { ...getDB().products[idx], ...data, updatedAt: new Date().toISOString() };
      return getDB().products[idx];
    },
    remove: (id: string) => {
      const idx = getDB().products.findIndex((p) => p.id === id);
      if (idx === -1) return false;
      getDB().products.splice(idx, 1);
      return true;
    },
  },
  orders: {
    list: () => getDB().orders,
    find: (id: string) => getDB().orders.find((o) => o.id === id),
    update: (id: string, data: Partial<Order>) => {
      const idx = getDB().orders.findIndex((o) => o.id === id);
      if (idx === -1) return null;
      getDB().orders[idx] = { ...getDB().orders[idx], ...data };
      return getDB().orders[idx];
    },
  },
};

export const STATUS_META = {
  category: {
    active: { label: "启用", tone: "success" },
    disabled: { label: "禁用", tone: "neutral" },
  },
  product: {
    on_sale: { label: "在售", tone: "success" },
    off_shelf: { label: "下架", tone: "neutral" },
    out_of_stock: { label: "缺货", tone: "warning" },
  },
  order: {
    pending_pay: { label: "待支付", tone: "warning" },
    paid: { label: "已支付", tone: "info" },
    shipped: { label: "已发货", tone: "info" },
    completed: { label: "已完成", tone: "success" },
    cancelled: { label: "已取消", tone: "danger" },
  },
} as const;
