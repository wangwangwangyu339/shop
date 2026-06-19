/**
 * Mock 数据层 - 模拟后端数据库
 * 在 Node 进程内维护一份 in-memory 数据，用于 API 路由读写
 * 用 globalThis 缓存避免 HMR 重置
 */

export type CategoryStatus = "active" | "disabled";
export type ProductStatus = "on_sale" | "off_shelf" | "out_of_stock";
export type OrderStatus = "pending_pay" | "paid" | "shipped" | "completed" | "cancelled";
export type BrandStatus = "active" | "disabled";
export type SpecStatus = "active" | "disabled";

/** 类目最大层级（顶级=0, 一级=1, 二级=2, ...） */
export const MAX_CATEGORY_LEVEL = 2; // 3 级类目：0/1/2

export interface Category {
  id: string;
  name: string;
  parentId: string | null;
  /** 0 顶级 / 1 一级 / 2 二级 */
  level: number;
  sort: number;
  status: CategoryStatus;
  createdAt: string;
}

export interface Brand {
  id: string;
  name: string;
  logo: string;
  description: string;
  sort: number;
  status: BrandStatus;
  createdAt: string;
}

/** 商品规格模板：定义一类规格（如"颜色"）及其可选值 */
export interface Spec {
  id: string;
  name: string;
  values: string[];
  sort: number;
  status: SpecStatus;
  createdAt: string;
}

/** 商品关联的规格：商品已选用的规格值集合 */
export interface ProductSpec {
  specId: string;
  name: string;
  values: string[];
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  categoryName?: string;
  brandId: string | null;
  brandName?: string;
  specs: ProductSpec[];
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
  brands: Brand[];
  specs: Spec[];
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
    // 顶级
    { id: "c-1", name: "服饰鞋包", parentId: null, level: 0, sort: 1, status: "active", createdAt: new Date(base - 86400000 * 90).toISOString() },
    { id: "c-2", name: "数码家电", parentId: null, level: 0, sort: 2, status: "active", createdAt: new Date(base - 86400000 * 85).toISOString() },
    { id: "c-3", name: "美妆个护", parentId: null, level: 0, sort: 3, status: "active", createdAt: new Date(base - 86400000 * 60).toISOString() },
    { id: "c-4", name: "食品生鲜", parentId: null, level: 0, sort: 4, status: "active", createdAt: new Date(base - 86400000 * 50).toISOString() },
    { id: "c-5", name: "家居日用", parentId: null, level: 0, sort: 5, status: "disabled", createdAt: new Date(base - 86400000 * 40).toISOString() },

    // 一级 - 服饰鞋包
    { id: "c-1-1", name: "男装", parentId: "c-1", level: 1, sort: 1, status: "active", createdAt: new Date(base - 86400000 * 80).toISOString() },
    { id: "c-1-2", name: "女装", parentId: "c-1", level: 1, sort: 2, status: "active", createdAt: new Date(base - 86400000 * 80).toISOString() },
    { id: "c-1-3", name: "运动鞋", parentId: "c-1", level: 1, sort: 3, status: "active", createdAt: new Date(base - 86400000 * 75).toISOString() },

    // 二级 - 男装
    { id: "c-1-1-1", name: "上装", parentId: "c-1-1", level: 2, sort: 1, status: "active", createdAt: new Date(base - 86400000 * 70).toISOString() },
    { id: "c-1-1-2", name: "下装", parentId: "c-1-1", level: 2, sort: 2, status: "active", createdAt: new Date(base - 86400000 * 70).toISOString() },
    { id: "c-1-1-3", name: "外套", parentId: "c-1-1", level: 2, sort: 3, status: "active", createdAt: new Date(base - 86400000 * 70).toISOString() },

    // 二级 - 女装
    { id: "c-1-2-1", name: "裙装", parentId: "c-1-2", level: 2, sort: 1, status: "active", createdAt: new Date(base - 86400000 * 65).toISOString() },
    { id: "c-1-2-2", name: "上装", parentId: "c-1-2", level: 2, sort: 2, status: "active", createdAt: new Date(base - 86400000 * 65).toISOString() },
    { id: "c-1-2-3", name: "下装", parentId: "c-1-2", level: 2, sort: 3, status: "active", createdAt: new Date(base - 86400000 * 65).toISOString() },

    // 二级 - 运动鞋
    { id: "c-1-3-1", name: "跑步鞋", parentId: "c-1-3", level: 2, sort: 1, status: "active", createdAt: new Date(base - 86400000 * 60).toISOString() },
    { id: "c-1-3-2", name: "板鞋", parentId: "c-1-3", level: 2, sort: 2, status: "active", createdAt: new Date(base - 86400000 * 60).toISOString() },

    // 一级 - 数码家电
    { id: "c-2-1", name: "手机", parentId: "c-2", level: 1, sort: 1, status: "active", createdAt: new Date(base - 86400000 * 70).toISOString() },
    { id: "c-2-2", name: "笔记本", parentId: "c-2", level: 1, sort: 2, status: "active", createdAt: new Date(base - 86400000 * 70).toISOString() },
    { id: "c-2-3", name: "小家电", parentId: "c-2", level: 1, sort: 3, status: "active", createdAt: new Date(base - 86400000 * 60).toISOString() },

    // 二级 - 手机
    { id: "c-2-1-1", name: "直板手机", parentId: "c-2-1", level: 2, sort: 1, status: "active", createdAt: new Date(base - 86400000 * 50).toISOString() },
    { id: "c-2-1-2", name: "折叠手机", parentId: "c-2-1", level: 2, sort: 2, status: "active", createdAt: new Date(base - 86400000 * 50).toISOString() },

    // 二级 - 笔记本
    { id: "c-2-2-1", name: "轻薄本", parentId: "c-2-2", level: 2, sort: 1, status: "active", createdAt: new Date(base - 86400000 * 45).toISOString() },
    { id: "c-2-2-2", name: "游戏本", parentId: "c-2-2", level: 2, sort: 2, status: "active", createdAt: new Date(base - 86400000 * 45).toISOString() },

    // 二级 - 小家电
    { id: "c-2-3-1", name: "清洁电器", parentId: "c-2-3", level: 2, sort: 1, status: "active", createdAt: new Date(base - 86400000 * 40).toISOString() },
    { id: "c-2-3-2", name: "厨房电器", parentId: "c-2-3", level: 2, sort: 2, status: "active", createdAt: new Date(base - 86400000 * 40).toISOString() },

    // 一级 - 美妆个护
    { id: "c-3-1", name: "护肤", parentId: "c-3", level: 1, sort: 1, status: "active", createdAt: new Date(base - 86400000 * 55).toISOString() },
    { id: "c-3-2", name: "彩妆", parentId: "c-3", level: 1, sort: 2, status: "active", createdAt: new Date(base - 86400000 * 55).toISOString() },

    // 二级 - 护肤
    { id: "c-3-1-1", name: "面部护理", parentId: "c-3-1", level: 2, sort: 1, status: "active", createdAt: new Date(base - 86400000 * 40).toISOString() },
    { id: "c-3-1-2", name: "眼部护理", parentId: "c-3-1", level: 2, sort: 2, status: "active", createdAt: new Date(base - 86400000 * 40).toISOString() },

    // 二级 - 彩妆
    { id: "c-3-2-1", name: "唇部", parentId: "c-3-2", level: 2, sort: 1, status: "active", createdAt: new Date(base - 86400000 * 35).toISOString() },
    { id: "c-3-2-2", name: "底妆", parentId: "c-3-2", level: 2, sort: 2, status: "active", createdAt: new Date(base - 86400000 * 35).toISOString() },
  ];
}

function buildBrands(): Brand[] {
  const base = Date.now();
  const items: Array<Omit<Brand, "id" | "createdAt" | "logo">> = [
    { name: "Apple / 苹果", description: "来自美国的全球高端消费电子品牌", sort: 1, status: "active" },
    { name: "华为 HUAWEI", description: "中国领先的 ICT 与智能终端品牌", sort: 2, status: "active" },
    { name: "小米 Xiaomi", description: "面向年轻人的科技潮牌", sort: 3, status: "active" },
    { name: "联想 Lenovo", description: "全球领先的 PC 与智能设备厂商", sort: 4, status: "active" },
    { name: "戴森 Dyson", description: "英国高端家电品牌", sort: 5, status: "active" },
    { name: "美的 Midea", description: "中国家电国民品牌", sort: 6, status: "active" },
    { name: "海尔 Haier", description: "全球化家电与智慧住居生态品牌", sort: 7, status: "active" },
    { name: "兰蔻 LANCOME", description: "法国高端护肤品牌", sort: 8, status: "active" },
    { name: "雅诗兰黛 Estée Lauder", description: "美国经典奢华护肤品牌", sort: 9, status: "active" },
    { name: "YSL 圣罗兰", description: "法国高定彩妆品牌", sort: 10, status: "active" },
    { name: "阿玛尼 GIORGIO ARMANI", description: "意大利奢侈美妆品牌", sort: 11, status: "active" },
    { name: "优衣库 UNIQLO", description: "日本快时尚服装品牌", sort: 12, status: "active" },
    { name: "无品牌", description: "通用无品牌商品", sort: 99, status: "disabled" },
  ];
  return items.map((b, i) => ({
    ...b,
    id: `b-${i + 1}`,
    logo: `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(b.name)}&backgroundType=gradientLinear&backgroundColor=4f46e5,e0e7ff`,
    createdAt: new Date(base - 86400000 * (30 + i)).toISOString(),
  }));
}

function buildSpecs(): Spec[] {
  const base = Date.now();
  const items: Array<Omit<Spec, "id" | "createdAt">> = [
    { name: "颜色", values: ["黑色", "白色", "灰色", "红色", "蓝色", "绿色", "米色", "粉色", "金色", "银色"], sort: 1, status: "active" },
    { name: "尺码", values: ["XS", "S", "M", "L", "XL", "XXL", "XXXL"], sort: 2, status: "active" },
    { name: "鞋码", values: ["38", "39", "40", "41", "42", "43", "44", "45"], sort: 3, status: "active" },
    { name: "容量", values: ["64GB", "128GB", "256GB", "512GB", "1TB"], sort: 4, status: "active" },
    { name: "内存", values: ["8GB", "16GB", "32GB", "64GB"], sort: 5, status: "active" },
    { name: "屏幕尺寸", values: ['13.3"', '14"', '15.6"', '16"'], sort: 6, status: "active" },
    { name: "材质", values: ["纯棉", "麻", "真丝", "羊毛", "涤纶", "混纺"], sort: 7, status: "active" },
    { name: "净含量", values: ["30ml", "50ml", "100ml", "200ml", "500ml"], sort: 8, status: "active" },
  ];
  return items.map((s, i) => ({
    ...s,
    id: `s-${i + 1}`,
    createdAt: new Date(base - 86400000 * (20 + i)).toISOString(),
  }));
}

function buildProducts(): Product[] {
  const base = Date.now();
  const samples: Array<{
    name: string;
    categoryId: string;
    brandId: string;
    specs: ProductSpec[];
    price: number;
    stock: number;
    sales: number;
    status: ProductStatus;
    description: string;
  }> = [
    { name: "经典白衬衫 商务通勤", categoryId: "c-1-1-1", brandId: "b-12", specs: [{ specId: "s-1", name: "颜色", values: ["白色", "蓝色"] }, { specId: "s-2", name: "尺码", values: ["M", "L", "XL"] }], price: 299, stock: 120, sales: 532, status: "on_sale", description: "100% 精梳棉，免烫工艺" },
    { name: "修身西装外套 男士", categoryId: "c-1-1-3", brandId: "b-12", specs: [{ specId: "s-1", name: "颜色", values: ["黑色", "灰色", "蓝色"] }, { specId: "s-2", name: "尺码", values: ["L", "XL", "XXL"] }], price: 899, stock: 56, sales: 234, status: "on_sale", description: "意大利面料，立体剪裁" },
    { name: "印花连衣裙 春夏新款", categoryId: "c-1-2-1", brandId: "b-12", specs: [{ specId: "s-1", name: "颜色", values: ["红色", "蓝色", "粉色"] }, { specId: "s-2", name: "尺码", values: ["S", "M", "L"] }], price: 459, stock: 200, sales: 1280, status: "on_sale", description: "雪纺面料，法式碎花" },
    { name: "高腰牛仔短裤", categoryId: "c-1-2-3", brandId: "b-12", specs: [{ specId: "s-1", name: "颜色", values: ["蓝色", "白色"] }, { specId: "s-2", name: "尺码", values: ["S", "M", "L", "XL"] }], price: 199, stock: 350, sales: 980, status: "on_sale", description: "弹力修身，夏季必备" },
    { name: "专业跑步鞋 男款", categoryId: "c-1-3-1", brandId: "b-12", specs: [{ specId: "s-1", name: "颜色", values: ["黑色", "白色", "红色"] }, { specId: "s-3", name: "鞋码", values: ["40", "41", "42", "43", "44"] }], price: 699, stock: 88, sales: 412, status: "on_sale", description: "透气网面，缓震回弹" },
    { name: "复古板鞋 街头潮流", categoryId: "c-1-3-2", brandId: "b-12", specs: [{ specId: "s-1", name: "颜色", values: ["白色", "黑色"] }, { specId: "s-3", name: "鞋码", values: ["39", "40", "41", "42"] }], price: 549, stock: 0, sales: 765, status: "out_of_stock", description: "硫化帆布，百搭经典" },
    { name: "iPhone 15 Pro 256GB", categoryId: "c-2-1-1", brandId: "b-1", specs: [{ specId: "s-1", name: "颜色", values: ["黑色", "白色", "金色", "银色"] }, { specId: "s-4", name: "容量", values: ["256GB", "512GB", "1TB"] }], price: 8999, stock: 42, sales: 156, status: "on_sale", description: "钛金属机身，A17 Pro 芯片" },
    { name: "华为 Mate 60 Pro", categoryId: "c-2-1-1", brandId: "b-2", specs: [{ specId: "s-1", name: "颜色", values: ["黑色", "白色", "绿色"] }, { specId: "s-4", name: "容量", values: ["256GB", "512GB", "1TB"] }], price: 6999, stock: 18, sales: 289, status: "on_sale", description: "麒麟 9000S，鸿蒙 4.0" },
    { name: "MacBook Air 13 M3", categoryId: "c-2-2-1", brandId: "b-1", specs: [{ specId: "s-1", name: "颜色", values: ["黑色", "白色", "金色", "银色"] }, { specId: "s-5", name: "内存", values: ["8GB", "16GB"] }, { specId: "s-6", name: "屏幕尺寸", values: ['13.3"'] }], price: 9999, stock: 25, sales: 98, status: "on_sale", description: "8 核 CPU，16GB 统一内存" },
    { name: "ThinkPad X1 Carbon", categoryId: "c-2-2-1", brandId: "b-4", specs: [{ specId: "s-1", name: "颜色", values: ["黑色"] }, { specId: "s-5", name: "内存", values: ["16GB", "32GB"] }, { specId: "s-6", name: "屏幕尺寸", values: ['14"'] }], price: 12999, stock: 12, sales: 67, status: "on_sale", description: "商务旗舰，碳纤维机身" },
    { name: "戴森 V12 吸尘器", categoryId: "c-2-3-1", brandId: "b-5", specs: [{ specId: "s-1", name: "颜色", values: ["金色", "白色"] }], price: 3990, stock: 0, sales: 145, status: "out_of_stock", description: "激光显尘，强劲吸力" },
    { name: "美的电饭煲 智能款", categoryId: "c-2-3-2", brandId: "b-6", specs: [{ specId: "s-1", name: "颜色", values: ["白色", "黑色"] }, { specId: "s-4", name: "容量", values: ["64GB", "128GB", "256GB"] }], price: 599, stock: 200, sales: 678, status: "off_shelf", description: "IH 加热，24h 预约" },
    { name: "兰蔻小黑瓶精华 50ml", categoryId: "c-3-1-1", brandId: "b-8", specs: [{ specId: "s-8", name: "净含量", values: ["50ml", "100ml"] }], price: 1280, stock: 88, sales: 432, status: "on_sale", description: "修护肌底，抗老精华" },
    { name: "雅诗兰黛小棕瓶", categoryId: "c-3-1-1", brandId: "b-9", specs: [{ specId: "s-8", name: "净含量", values: ["30ml", "50ml", "100ml"] }], price: 980, stock: 65, sales: 521, status: "on_sale", description: "夜间修护，DNA 修护酶" },
    { name: "YSL 圣罗兰 限定口红", categoryId: "c-3-2-1", brandId: "b-10", specs: [{ specId: "s-1", name: "颜色", values: ["红色", "粉色"] }], price: 320, stock: 150, sales: 890, status: "on_sale", description: "丝绒质地，持久显色" },
    { name: "阿玛尼 405 唇釉", categoryId: "c-3-2-1", brandId: "b-11", specs: [{ specId: "s-1", name: "颜色", values: ["红色"] }], price: 310, stock: 80, sales: 612, status: "on_sale", description: "烂番茄色，丝绒哑光" },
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
  const productSamples = [
    { name: "经典白衬衫 商务通勤", sku: "SKU10001" },
    { name: "印花连衣裙 春夏新款", sku: "SKU10003" },
    { name: "iPhone 15 Pro 256GB", sku: "SKU10007" },
    { name: "MacBook Air 13 M3", sku: "SKU10009" },
    { name: "戴森 V12 吸尘器", sku: "SKU10011" },
    { name: "兰蔻小黑瓶精华 50ml", sku: "SKU10013" },
    { name: "YSL 圣罗兰 限定口红", sku: "SKU10015" },
    { name: "专业跑步鞋 男款", sku: "SKU10005" },
  ];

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
      const sample = productSamples[(i + j) % productSamples.length];
      items.push({
        productId: `p-${((i + j) % 16) + 1}`,
        productName: sample.name,
        sku: sample.sku,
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
      brands: buildBrands(),
      specs: buildSpecs(),
      products: buildProducts(),
      orders: buildOrders(),
    };
  } else {
    // 兼容旧版本 HMR 缓存：若 globalThis 缺少新字段则补齐
    const cached = globalThis.__MOCK_DB__ as Partial<MockDB>;
    if (!cached.brands) cached.brands = buildBrands();
    if (!cached.specs) cached.specs = buildSpecs();
    if (!cached.categories) cached.categories = buildCategories();
    if (!cached.products) cached.products = buildProducts();
    if (!cached.orders) cached.orders = buildOrders();
  }
  return globalThis.__MOCK_DB__;
}

/** 计算类目层级 */
export function calcLevel(parentId: string | null): number {
  if (!parentId) return 0;
  const parent = getDB().categories.find((c) => c.id === parentId);
  if (!parent) return 0;
  return parent.level + 1;
}

export const db = {
  categories: {
    list: () => getDB().categories,
    find: (id: string) => getDB().categories.find((c) => c.id === id),
    hasChildren: (id: string) => getDB().categories.some((c) => c.parentId === id),
    create: (data: Omit<Category, "id" | "createdAt" | "level">) => {
      const level = calcLevel(data.parentId);
      if (level > MAX_CATEGORY_LEVEL) {
        throw new Error(`类目最多支持 ${MAX_CATEGORY_LEVEL + 1} 级`);
      }
      const cat: Category = {
        ...data,
        id: `c-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        level,
        createdAt: new Date().toISOString(),
      };
      getDB().categories.push(cat);
      return cat;
    },
    update: (id: string, data: Partial<Category>) => {
      const idx = getDB().categories.findIndex((c) => c.id === id);
      if (idx === -1) return null;
      const current = getDB().categories[idx];
      const newParentId = data.parentId !== undefined ? data.parentId : current.parentId;
      const newLevel = calcLevel(newParentId);
      if (newLevel > MAX_CATEGORY_LEVEL) {
        throw new Error(`类目最多支持 ${MAX_CATEGORY_LEVEL + 1} 级`);
      }
      // 不能挂到自己或自己的子级下
      if (newParentId) {
        let cur = getDB().categories.find((c) => c.id === newParentId);
        while (cur) {
          if (cur.id === id) throw new Error("不能将类目挂到自身或子级下");
          cur = cur.parentId ? getDB().categories.find((c) => c.id === cur!.parentId) : undefined;
        }
      }
      getDB().categories[idx] = { ...current, ...data, level: newLevel };
      // 同步子级 level
      const bumpChildren = (pid: string, delta: number) => {
        getDB().categories.forEach((c) => {
          if (c.parentId === pid) {
            c.level = c.level + delta;
            bumpChildren(c.id, delta);
          }
        });
      };
      bumpChildren(id, newLevel - current.level);
      return getDB().categories[idx];
    },
    remove: (id: string) => {
      const idx = getDB().categories.findIndex((c) => c.id === id);
      if (idx === -1) return false;
      getDB().categories.splice(idx, 1);
      // 级联删除子类目
      const toRemove: string[] = [id];
      while (toRemove.length) {
        const pid = toRemove.pop()!;
        getDB().categories.forEach((c) => {
          if (c.parentId === pid) toRemove.push(c.id);
        });
      }
      getDB().categories = getDB().categories.filter((c) => !toRemove.includes(c.id));
      return true;
    },
  },
  brands: {
    list: () => getDB().brands,
    find: (id: string) => getDB().brands.find((b) => b.id === id),
    create: (data: Omit<Brand, "id" | "createdAt">) => {
      const b: Brand = {
        ...data,
        id: `b-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        createdAt: new Date().toISOString(),
      };
      getDB().brands.push(b);
      return b;
    },
    update: (id: string, data: Partial<Brand>) => {
      const idx = getDB().brands.findIndex((b) => b.id === id);
      if (idx === -1) return null;
      getDB().brands[idx] = { ...getDB().brands[idx], ...data };
      return getDB().brands[idx];
    },
    remove: (id: string) => {
      const idx = getDB().brands.findIndex((b) => b.id === id);
      if (idx === -1) return false;
      getDB().brands.splice(idx, 1);
      return true;
    },
  },
  specs: {
    list: () => getDB().specs,
    find: (id: string) => getDB().specs.find((s) => s.id === id),
    create: (data: Omit<Spec, "id" | "createdAt">) => {
      const s: Spec = {
        ...data,
        id: `s-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        createdAt: new Date().toISOString(),
      };
      getDB().specs.push(s);
      return s;
    },
    update: (id: string, data: Partial<Spec>) => {
      const idx = getDB().specs.findIndex((s) => s.id === id);
      if (idx === -1) return null;
      getDB().specs[idx] = { ...getDB().specs[idx], ...data };
      return getDB().specs[idx];
    },
    remove: (id: string) => {
      const idx = getDB().specs.findIndex((s) => s.id === id);
      if (idx === -1) return false;
      getDB().specs.splice(idx, 1);
      return true;
    },
  },
  products: {
    list: () => getDB().products,
    find: (id: string) => getDB().products.find((p) => p.id === id),
    create: (data: Omit<Product, "id" | "createdAt" | "updatedAt" | "sales">) => {
      const p: Product = {
        ...data,
        id: `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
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
  brand: {
    active: { label: "启用", tone: "success" },
    disabled: { label: "禁用", tone: "neutral" },
  },
  spec: {
    active: { label: "启用", tone: "success" },
    disabled: { label: "禁用", tone: "neutral" },
  },
} as const;
