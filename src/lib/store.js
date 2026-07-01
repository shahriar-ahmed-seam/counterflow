// =============================================================================
// CounterFlow — Browser data layer
// A complete, offline-first replacement for the original Electron IPC bridge.
// Persists to localStorage and exposes the exact `window.api.*` surface the app
// already expects, so the POS runs standalone in any browser (and on Vercel).
// =============================================================================

const KEYS = {
  products: "cf_products",
  sales: "cf_sales",
  saleItems: "cf_sale_items",
  settings: "cf_settings",
  seq: "cf_seq",
};

const read = (k, fallback) => {
  try {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

// -----------------------------------------------------------------------------
// Seed data — realistic BD computer-hardware shop
// -----------------------------------------------------------------------------
const IMG = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=200&q=60`;

const SEED_PRODUCTS = [
  ["AMD Ryzen 5 7600", "Processor", "AMD", 24500, 27500, 22, IMG("photo-1555617981-dac3880eac6e")],
  ["AMD Ryzen 7 7800X3D", "Processor", "AMD", 46000, 51000, 9, IMG("photo-1591799264318-7e6ef8ddb7ea")],
  ["Intel Core i5-13400F", "Processor", "Intel", 20500, 23000, 15, IMG("photo-1555617981-dac3880eac6e")],
  ["Intel Core i7-14700K", "Processor", "Intel", 44000, 48500, 4, IMG("photo-1591799264318-7e6ef8ddb7ea")],
  ["NVIDIA RTX 4060", "Graphics Card", "Gigabyte", 38000, 42500, 12, IMG("photo-1591488320449-011701bb6704")],
  ["NVIDIA RTX 4070 Super", "Graphics Card", "MSI", 68000, 74000, 3, IMG("photo-1587202372775-e229f172b9d7")],
  ["NVIDIA RTX 4090", "Graphics Card", "ASUS ROG", 185000, 205000, 2, IMG("photo-1591488320449-011701bb6704")],
  ["Samsung 990 Pro 2TB", "Storage", "Samsung", 17500, 19999, 30, IMG("photo-1597872200969-2b65d56bd16b")],
  ["WD Blue SN580 1TB", "Storage", "WD", 8500, 9999, 40, IMG("photo-1531492746076-161ca9bcad58")],
  ["Seagate Barracuda 2TB", "Storage", "Seagate", 5500, 6500, 25, IMG("photo-1531492746076-161ca9bcad58")],
  ["Corsair Vengeance 16GB DDR5", "Memory", "Corsair", 6200, 7200, 3, IMG("photo-1562976540-1502c2145186")],
  ["G.Skill Trident Z5 32GB", "Memory", "G.Skill", 13500, 15500, 18, IMG("photo-1541029071515-84cc54f84dc5")],
  ["Keychron K8 Pro", "Peripheral", "Keychron", 12500, 14500, 20, IMG("photo-1618384887929-16ec33fab9ef")],
  ["Logitech G502 Hero", "Peripheral", "Logitech", 4200, 5200, 35, IMG("photo-1527814050087-3793815479db")],
  ["LG UltraGear 27\" 165Hz", "Monitor", "LG", 32000, 36500, 8, IMG("photo-1527443154391-507e9dc6c5cc")],
  ["Dell S2421HN 24\"", "Monitor", "Dell", 16500, 18999, 14, IMG("photo-1527443154391-507e9dc6c5cc")],
  ["Corsair RM750e PSU", "Power", "Corsair", 9500, 11000, 5, IMG("photo-1587145820266-a5951ee6f620")],
  ["Cooler Master Hyper 212", "Cooling", "Cooler Master", 3200, 3999, 26, IMG("photo-1587202372634-32705e3bf49c")],
  ["NZXT H5 Flow Case", "Casing", "NZXT", 8900, 10500, 11, IMG("photo-1587202372634-32705e3bf49c")],
  ["ASUS TUF B650 Plus", "Motherboard", "ASUS", 21000, 23999, 7, IMG("photo-1518770660439-4636190af475")],
  ["MSI B760M Mortar", "Motherboard", "MSI", 18500, 21000, 9, IMG("photo-1518770660439-4636190af475")],
  ["TP-Link Archer AX55", "Networking", "TP-Link", 6500, 7800, 16, IMG("photo-1558494949-ef010cbdcc31")],
  ["Sony WH-CH720N", "Peripheral", "Sony", 11500, 13500, 6, IMG("photo-1505740420928-5e560c06d30e")],
  ["A4Tech Fstyler Combo", "Peripheral", "A4Tech", 1200, 1650, 50, IMG("photo-1527814050087-3793815479db")],
];

const CATALOG = [
  ["MSI RTX 4060 Ti Gaming X 8G", "Graphics Card", "MSI", 52000, "GPU-4060TI-MSI"],
  ["Gigabyte RTX 4080 Super", "Graphics Card", "Gigabyte", 135000, "GPU-4080S-GB"],
  ["AMD Radeon RX 7800 XT", "Graphics Card", "Sapphire", 62000, "GPU-7800XT-SAP"],
  ["Intel Core i9-14900K", "Processor", "Intel", 62000, "CPU-14900K"],
  ["AMD Ryzen 9 7950X", "Processor", "AMD", 68000, "CPU-7950X"],
  ["Crucial T700 4TB Gen5", "Storage", "Crucial", 58000, "SSD-T700-4TB"],
  ["Samsung 980 Pro 1TB", "Storage", "Samsung", 12500, "SSD-980P-1TB"],
  ["Kingston Fury Beast 64GB DDR5", "Memory", "Kingston", 28000, "RAM-FURY-64"],
  ["Razer BlackWidow V4", "Peripheral", "Razer", 16500, "KBD-BWV4"],
  ["Logitech MX Master 3S", "Peripheral", "Logitech", 11500, "MOU-MXM3S"],
  ["Samsung Odyssey G7 32\"", "Monitor", "Samsung", 68000, "MON-G7-32"],
  ["ASUS ROG Thor 1000W", "Power", "ASUS", 32000, "PSU-THOR-1000"],
  ["Lian Li O11 Dynamic", "Casing", "Lian Li", 15500, "CASE-O11D"],
  ["Noctua NH-D15", "Cooling", "Noctua", 11000, "COOL-NHD15"],
  ["Gigabyte X670E Aorus Master", "Motherboard", "Gigabyte", 48000, "MB-X670E-AM"],
  ["Elgato Stream Deck MK.2", "Peripheral", "Elgato", 18500, "ACC-SD-MK2"],
];

const DEFAULT_SETTINGS = {
  shop_name: "CounterFlow Hardware",
  shop_address: "Multiplan Center, Level 4, Dhaka",
  shop_phone: "01712345678",
  currency_symbol: "৳",
  receipt_footer:
    "Thank you for shopping with us! Brand warranty claims require the original invoice.",
  low_stock_threshold: "5",
};

// -----------------------------------------------------------------------------
// Seeding
// -----------------------------------------------------------------------------
function ensureSeed() {
  if (read(KEYS.products)) return;
  const products = SEED_PRODUCTS.map((p, i) => {
    const [name, category, brand, buy, sell, stock, image] = p;
    const code = String(100000 + i);
    return {
      id: i + 1,
      name,
      sku: `SKU-${code}`,
      barcode: code,
      brand,
      category,
      sub_category: "General",
      buy_price: buy,
      sell_price: sell,
      stock_quantity: stock,
      low_stock_alert: 5,
      warranty_days: 365,
      product_code: code,
      image_path: image,
      status: "active",
      notes: "",
      created_at: new Date().toISOString(),
    };
  });
  write(KEYS.products, products);
  write(KEYS.sales, []);
  write(KEYS.saleItems, []);
  write(KEYS.seq, { product: products.length, sale: 0 });
  if (!read(KEYS.settings)) write(KEYS.settings, DEFAULT_SETTINGS);
}

const nextId = (kind) => {
  const seq = read(KEYS.seq, { product: 0, sale: 0 });
  seq[kind] = (seq[kind] || 0) + 1;
  write(KEYS.seq, seq);
  return seq[kind];
};

// -----------------------------------------------------------------------------
// Products
// -----------------------------------------------------------------------------
function getProducts(filters = {}) {
  const { search = "", category = "", lowStockOnly = false, limit = 50, page = 1 } = filters;
  let items = read(KEYS.products, []).filter((p) => p.status === "active");
  if (search) {
    const q = search.toLowerCase();
    items = items.filter((p) =>
      [p.name, p.brand, p.sku, p.barcode, p.product_code]
        .filter(Boolean)
        .some((f) => String(f).toLowerCase().includes(q))
    );
  }
  if (category) items = items.filter((p) => p.category === category);
  if (lowStockOnly) items = items.filter((p) => p.stock_quantity <= p.low_stock_alert);
  items.sort((a, b) => a.name.localeCompare(b.name));
  const total = items.length;
  const start = (page - 1) * limit;
  return { products: items.slice(start, start + limit), total, page, limit };
}

const getProduct = (id) => read(KEYS.products, []).find((p) => p.id === id);

function getProductByBarcode(code) {
  return read(KEYS.products, []).find(
    (p) => p.barcode === code || p.sku === code || p.product_code === code
  );
}

function saveProduct(product) {
  const products = read(KEYS.products, []);
  if (product.id) {
    const idx = products.findIndex((p) => p.id === product.id);
    if (idx < 0) throw new Error("Product not found");
    products[idx] = { ...products[idx], ...product, updated_at: new Date().toISOString() };
  } else {
    const id = nextId("product");
    const code = product.product_code || String(Date.now());
    products.push({
      id,
      status: "active",
      low_stock_alert: 5,
      warranty_days: 0,
      image_path: "",
      notes: "",
      created_at: new Date().toISOString(),
      ...product,
      sku: product.sku || `SKU-${code}`,
      barcode: product.barcode || code,
      product_code: code,
    });
  }
  write(KEYS.products, products);
  return { ok: true };
}

function deleteProduct(id) {
  const products = read(KEYS.products, []);
  const idx = products.findIndex((p) => p.id === id);
  if (idx >= 0) {
    products[idx].status = "discontinued";
    write(KEYS.products, products);
  }
  return { ok: true };
}

// -----------------------------------------------------------------------------
// Sales
// -----------------------------------------------------------------------------
function createSale(saleData) {
  const {
    customer_name = "Walk-in Customer",
    items = [],
    discount_amount = 0,
    payment_method = "cash",
    paid_amount = 0,
  } = saleData;

  const products = read(KEYS.products, []);
  const subtotal = items.reduce((s, it) => s + it.sell_price * it.quantity, 0);
  const total_amount = Math.max(0, subtotal - discount_amount);
  const change_amount = Math.max(0, paid_amount - total_amount);

  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  const invoice_number = `INV-${dateStr}-${rand}`;
  const saleId = nextId("sale");
  const created_at = new Date().toISOString();

  // decrement stock
  for (const it of items) {
    const prod = products.find((p) => p.id === it.id);
    if (!prod) throw new Error(`Product ${it.id} not found`);
    if (prod.stock_quantity < it.quantity)
      throw new Error(`Insufficient stock for "${prod.name}"`);
    prod.stock_quantity -= it.quantity;
  }
  write(KEYS.products, products);

  const sales = read(KEYS.sales, []);
  sales.push({
    id: saleId,
    invoice_number,
    customer_name,
    subtotal,
    discount_amount,
    total_amount,
    paid_amount,
    change_amount,
    payment_method,
    created_at,
  });
  write(KEYS.sales, sales);

  const saleItems = read(KEYS.saleItems, []);
  for (const it of items) {
    saleItems.push({
      id: `${saleId}-${it.id}`,
      sale_id: saleId,
      product_id: it.id,
      product_name: it.name,
      quantity: it.quantity,
      unit_price: it.sell_price,
      buy_price: it.buy_price || 0,
      total_price: it.sell_price * it.quantity,
    });
  }
  write(KEYS.saleItems, saleItems);

  return { saleId, invoice_number, total_amount, change_amount };
}

function getSales(filters = {}) {
  const { search = "", dateFrom = "", dateTo = "" } = filters;
  let sales = read(KEYS.sales, []);
  if (search) {
    const q = search.toLowerCase();
    sales = sales.filter(
      (s) =>
        s.invoice_number.toLowerCase().includes(q) ||
        (s.customer_name || "").toLowerCase().includes(q)
    );
  }
  if (dateFrom) sales = sales.filter((s) => s.created_at >= dateFrom);
  if (dateTo) sales = sales.filter((s) => s.created_at <= dateTo + "T23:59:59");
  sales.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  return { sales, total: sales.length };
}

function getSaleDetails(saleId) {
  const sale = read(KEYS.sales, []).find((s) => s.id === saleId);
  if (!sale) return null;
  const items = read(KEYS.saleItems, []).filter((i) => i.sale_id === saleId);
  return { ...sale, items };
}

function voidSale(saleId) {
  const detail = getSaleDetails(saleId);
  if (!detail) throw new Error("Invoice not found");
  const products = read(KEYS.products, []);
  for (const it of detail.items) {
    const prod = products.find((p) => p.id === it.product_id);
    if (prod) prod.stock_quantity += it.quantity;
  }
  write(KEYS.products, products);
  write(KEYS.sales, read(KEYS.sales, []).filter((s) => s.id !== saleId));
  write(KEYS.saleItems, read(KEYS.saleItems, []).filter((i) => i.sale_id !== saleId));
  return { ok: true };
}

// -----------------------------------------------------------------------------
// Catalog (import)
// -----------------------------------------------------------------------------
function searchCatalog(q) {
  const query = (q || "").toLowerCase();
  const imported = read(KEYS.products, []);
  return CATALOG.filter(
    (c) => c[0].toLowerCase().includes(query) || c[2].toLowerCase().includes(query)
  ).map((c, i) => {
    const [name, main_category, brand, price, product_code] = c;
    return {
      id: 90000 + CATALOG.indexOf(c),
      name,
      main_category,
      sub_category: "General",
      brand,
      price,
      product_code,
      status: "In Stock",
      imported: imported.some((p) => p.product_code === product_code),
    };
  });
}

function importCatalogItem({ startech_id, sell_price, buy_price, stock_quantity }) {
  const cat = CATALOG[startech_id - 90000];
  if (!cat) throw new Error("Catalog item not found");
  const [name, category, brand, , product_code] = cat;
  const products = read(KEYS.products, []);
  if (products.some((p) => p.product_code === product_code))
    throw new Error("Product already imported");
  saveProduct({
    name,
    brand,
    category,
    sub_category: "General",
    buy_price,
    sell_price,
    stock_quantity,
    product_code,
  });
  return { ok: true };
}

// -----------------------------------------------------------------------------
// Settings & reports
// -----------------------------------------------------------------------------
const getSettings = () => read(KEYS.settings, DEFAULT_SETTINGS);

function saveSettings(obj) {
  write(KEYS.settings, { ...getSettings(), ...obj });
  return { ok: true };
}

function getDailySummary(date) {
  const from = date + "T00:00:00";
  const to = date + "T23:59:59";
  const sales = read(KEYS.sales, []).filter((s) => s.created_at >= from && s.created_at <= to);
  const items = read(KEYS.saleItems, []).filter((i) =>
    sales.some((s) => s.id === i.sale_id)
  );
  const revenue = sales.reduce((s, x) => s + x.total_amount, 0);
  const cost = items.reduce((s, x) => s + x.buy_price * x.quantity, 0);
  const salesValue = items.reduce((s, x) => s + x.unit_price * x.quantity, 0);
  return {
    date,
    total_sales: sales.length,
    total_revenue: revenue,
    total_items: items.reduce((s, x) => s + x.quantity, 0),
    profit: salesValue - cost,
  };
}

// -----------------------------------------------------------------------------
// Receipt printing (browser)
// -----------------------------------------------------------------------------
function printReceipt(html) {
  const frame = document.createElement("iframe");
  frame.style.position = "fixed";
  frame.style.right = "0";
  frame.style.bottom = "0";
  frame.style.width = "0";
  frame.style.height = "0";
  frame.style.border = "0";
  document.body.appendChild(frame);
  const doc = frame.contentWindow.document;
  doc.open();
  doc.write(`<!doctype html><html><head><style>
    * { font-family: 'Courier New', monospace; color:#000; }
    body { width: 280px; margin: 0 auto; padding: 8px; font-size: 12px; }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .bold { font-weight: 700; }
    .divider { border-top: 1px dashed #000; margin: 6px 0; }
    table { width: 100%; border-collapse: collapse; }
    td, th { font-size: 12px; }
  </style></head><body>${html}</body></html>`);
  doc.close();
  return new Promise((resolve) => {
    setTimeout(() => {
      frame.contentWindow.focus();
      frame.contentWindow.print();
      setTimeout(() => {
        document.body.removeChild(frame);
        resolve({ ok: true });
      }, 500);
    }, 250);
  });
}

// -----------------------------------------------------------------------------
// Install the window.api bridge
// -----------------------------------------------------------------------------
export function installApi() {
  ensureSeed();
  const wrap = (fn) => (...args) => Promise.resolve(fn(...args));
  window.api = {
    getProducts: wrap(getProducts),
    getProduct: wrap(getProduct),
    getProductByBarcode: wrap(getProductByBarcode),
    saveProduct: wrap(saveProduct),
    deleteProduct: wrap(deleteProduct),
    createSale: wrap(createSale),
    getSales: wrap(getSales),
    getSaleDetails: wrap(getSaleDetails),
    voidSale: wrap(voidSale),
    searchCatalog: wrap(searchCatalog),
    importCatalogItem: wrap(importCatalogItem),
    getSettings: wrap(getSettings),
    saveSettings: wrap(saveSettings),
    getDailySummary: wrap(getDailySummary),
    printReceipt: (html) => printReceipt(html),
  };
}

export function resetDemoData() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  ensureSeed();
}
