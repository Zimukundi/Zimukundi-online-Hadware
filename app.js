/* ========================================================================== APPLICATION CONFIGURATION AND DATA CONTRACTS ========================================================================== Supabase objects/fields referenced by this page: products: id, name, category, price, unit, status, description, image_url, featured, active, created_at and updated_at. admin_users: user_id (Supabase Auth UUID; explicit administrator allow-list). orders: customer_name, customer_phone or notes containing "Phone:", delivery_area/customer_city, status, created_at, id and order details. quote_requests: customer_name, phone, location, details, status, created_at and id. RPC contract: place_order(p_customer_name, p_delivery_area, p_notes, p_items) where p_items is [{ product_id, quantity }]. The server-side RPC must validate product prices and availability; never trust browser totals. Storage: Public/readable bucket "product-images" is used for product photos. Security: Enable Row Level Security. Public visitors should only read active products and submit requests through narrowly scoped policies/RPC. Only authorised admins should manage products and read/update orders and quote requests. Exact SQL and policies are project-specific and are not included here. ========================================================================== */
// These are browser-safe public credentials. Never use the service-role key here.
const SUPABASE_URL = "https://unukhcighfvcrawodzyl.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_5N7y2CtyhkajvUuuwgMlbw_3KmlDv1X";
const ready = !!(
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_") &&
  SUPABASE_ANON_KEY &&
  !SUPABASE_ANON_KEY.includes("YOUR_")
);
/* The Supabase SDK is large and is only needed for orders, quotes and the owner
   dashboard, so it loads on demand instead of blocking the catalogue. */
let db = null,
  _dbp = null;
function getDb() {
  if (db) return Promise.resolve(db);
  if (!ready) return Promise.reject(new Error("Supabase is not configured"));
  return (_dbp ||= new Promise((resolve, reject) => {
    const make = () => {
      db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      resolve(db);
    };
    if (window.supabase) return make();
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
    s.onload = make;
    s.onerror = () => {
      _dbp = null;
      reject(new Error("Could not load the database library"));
    };
    document.head.appendChild(s);
  }));
}
const PRODUCT_COLS =
  "id,name,category,price,unit,status,description,image_url,featured,active,created_at,updated_at";
/* Public catalogue read goes straight to the REST API (no SDK needed); the SDK is the fallback. */
async function fetchProducts() {
  try {
    const r = await fetch(
      `${SUPABASE_URL}/rest/v1/products?select=${PRODUCT_COLS}&active=eq.true&order=created_at.desc`,
      { headers: { apikey: SUPABASE_ANON_KEY, Accept: "application/json" } }
    );
    if (r.ok) return { data: await r.json(), error: null };
  } catch (e) {}
  try {
    const d = await getDb();
    return await d
      .from("products")
      .select(PRODUCT_COLS)
      .eq("active", true)
      .order("created_at", { ascending: false });
  } catch (e) {
    return { data: null, error: e };
  }
}
/* Fallback catalogue used for preview/demo when remote products are unavailable. Replace/update these examples with real catalogue records before launch. */
const demo = [
  {
    id: "cement-325",
    name: "Portland Cement 32.5",
    category: "Construction",
    unit: "50kg bag",
    price: 10.5,
    status: "Available on Request",
    description: "General-purpose cement for building and concrete work.",
    image_url:
      "https://images.unsplash.com/photo-1513467655676-561b7d489a88?auto=format&fit=crop&w=400&q=75",
    featured: true,
  },
  {
    id: "pvc-110",
    name: "PVC Pipe 110mm",
    category: "Plumbing",
    unit: "6m length",
    price: 18,
    status: "Available on Request",
    description: "uPVC pipe for drainage and plumbing installations.",
    image_url:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=400&q=75",
    featured: true,
  },
  {
    id: "pump",
    name: "Water Pump",
    category: "Water & Irrigation",
    unit: "each",
    price: 95,
    status: "Available on Request",
    description: "Pump options for domestic and agricultural water supply.",
    image_url:
      "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=400&q=75",
    featured: true,
  },
  {
    id: "ibr",
    name: "IBR Roofing Sheets",
    category: "Construction",
    unit: "per metre",
    price: 8.75,
    status: "Available on Request",
    description: "Roofing sheets sourced to your required lengths and gauge.",
    image_url:
      "https://images.unsplash.com/photo-1635424710928-0e3b1c8b0b7c?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "mixer",
    name: "Basin Mixer Tap",
    category: "Plumbing",
    unit: "each",
    price: 28,
    status: "Available on Request",
    description: "Mixer tap options for bathroom installations.",
    image_url:
      "https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "drip",
    name: "Drip Irrigation Kit",
    category: "Water & Irrigation",
    unit: "set",
    price: 65,
    status: "Available on Request",
    description: "Drip irrigation components for efficient crop watering.",
    image_url:
      "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "solar",
    name: "Solar Panel",
    category: "Solar",
    unit: "each",
    price: 120,
    status: "Available on Request",
    description: "Solar panel options for water pumping and power systems.",
    image_url:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "cable",
    name: "Electrical Cable",
    category: "Electrical",
    unit: "per metre",
    price: 1.85,
    status: "Available on Request",
    description: "Electrical cable sourced to your project specification.",
    image_url:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-01",
    name: "Concrete Blocks",
    category: "Construction",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "Concrete masonry blocks for walling and building work.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-02",
    name: "Common Bricks",
    category: "Construction",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "Common clay bricks for general construction.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-03",
    name: "River Sand",
    category: "Construction",
    unit: "cubic metre",
    price: 0,
    status: "Available on Request",
    description: "River sand for mortar, concrete and building work.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-04",
    name: "Pit Sand",
    category: "Construction",
    unit: "cubic metre",
    price: 0,
    status: "Available on Request",
    description: "Pit sand for selected building and plastering applications.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-05",
    name: "3/4 Stone",
    category: "Construction",
    unit: "cubic metre",
    price: 0,
    status: "Available on Request",
    description: "Crushed stone aggregate for concrete works.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-06",
    name: "Building Lime",
    category: "Construction",
    unit: "bag",
    price: 0,
    status: "Available on Request",
    description: "Lime for approved building and finishing applications.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-07",
    name: "Roofing Nails",
    category: "Construction",
    unit: "kg",
    price: 0,
    status: "Available on Request",
    description: "Roofing nails for sheet and timber fixing.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-08",
    name: "DPC Roll",
    category: "Construction",
    unit: "roll",
    price: 0,
    status: "Available on Request",
    description: "Damp-proof course material for wall foundations.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-09",
    name: "Binding Wire",
    category: "Construction",
    unit: "kg",
    price: 0,
    status: "Available on Request",
    description: "Binding wire for reinforcing steel and general site use.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-10",
    name: "Reinforcement Steel",
    category: "Construction",
    unit: "length",
    price: 0,
    status: "Available on Request",
    description: "Reinforcing bars sourced to required diameter and length.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-11",
    name: "Timber Planks",
    category: "Construction",
    unit: "length",
    price: 0,
    status: "Available on Request",
    description: "Construction timber sourced to project dimensions.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-12",
    name: "Ceiling Boards",
    category: "Construction",
    unit: "board",
    price: 0,
    status: "Available on Request",
    description: "Ceiling boards for interior ceiling installations.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-13",
    name: "Tile Adhesive",
    category: "Construction",
    unit: "bag",
    price: 0,
    status: "Available on Request",
    description: "Adhesive for ceramic and porcelain tile installation.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-14",
    name: "Ceramic Floor Tiles",
    category: "Construction",
    unit: "square metre",
    price: 0,
    status: "Available on Request",
    description: "Floor tiles sourced in the required size and finish.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-15",
    name: "Paint",
    category: "Construction",
    unit: "20 litre bucket",
    price: 0,
    status: "Available on Request",
    description: "Interior and exterior paint options by specification.",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-16",
    name: "PVC Pipe 50mm",
    category: "Plumbing",
    unit: "6m length",
    price: 0,
    status: "Available on Request",
    description: "uPVC pipe for drainage and plumbing installations.",
    image_url:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-17",
    name: "PVC Pipe 32mm",
    category: "Plumbing",
    unit: "6m length",
    price: 0,
    status: "Available on Request",
    description: "uPVC pipe for water and plumbing applications.",
    image_url:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-18",
    name: "PPR Pipe",
    category: "Plumbing",
    unit: "length",
    price: 0,
    status: "Available on Request",
    description: "PPR pipe for hot and cold water installations.",
    image_url:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-19",
    name: "PVC Elbows and Tees",
    category: "Plumbing",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "PVC fittings in required diameters and configurations.",
    image_url:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-20",
    name: "Gate Valve",
    category: "Plumbing",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description:
      "Isolation valves sourced to required size and pressure rating.",
    image_url:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-21",
    name: "Non-Return Valve",
    category: "Plumbing",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "Check valves for water supply and pumping systems.",
    image_url:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-22",
    name: "Water Storage Tank",
    category: "Plumbing",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "Water tanks sourced in required storage capacities.",
    image_url:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-23",
    name: "Toilet Suite",
    category: "Plumbing",
    unit: "set",
    price: 0,
    status: "Available on Request",
    description: "Complete toilet suite options for bathroom installations.",
    image_url:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-24",
    name: "Shower Mixer",
    category: "Plumbing",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "Shower mixer options for bathroom installations.",
    image_url:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-25",
    name: "Kitchen Sink",
    category: "Plumbing",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "Kitchen sinks sourced in required material and size.",
    image_url:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-26",
    name: "Submersible Pump",
    category: "Water & Irrigation",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description:
      "Submersible pumps selected to duty point and borehole details.",
    image_url:
      "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-27",
    name: "Borehole Casing",
    category: "Water & Irrigation",
    unit: "length",
    price: 0,
    status: "Available on Request",
    description:
      "Borehole casing sourced to required diameter and specification.",
    image_url:
      "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-28",
    name: "HDPE Pipe",
    category: "Water & Irrigation",
    unit: "coil",
    price: 0,
    status: "Available on Request",
    description: "HDPE pipe for water reticulation and irrigation.",
    image_url:
      "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-29",
    name: "Sprinkler Set",
    category: "Water & Irrigation",
    unit: "set",
    price: 0,
    status: "Available on Request",
    description:
      "Sprinkler irrigation equipment for agricultural applications.",
    image_url:
      "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-30",
    name: "Irrigation Filters",
    category: "Water & Irrigation",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "Screen and disc filters for irrigation systems.",
    image_url:
      "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-31",
    name: "Irrigation Valves",
    category: "Water & Irrigation",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "Control valves for irrigation network installations.",
    image_url:
      "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-32",
    name: "Water Meter",
    category: "Water & Irrigation",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "Water meters sourced to required connection size.",
    image_url:
      "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-33",
    name: "Solar Pump Controller",
    category: "Solar",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description:
      "Solar pump controllers matched to pump and array requirements.",
    image_url:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-34",
    name: "Solar Inverter",
    category: "Solar",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "Inverters sourced to required voltage and power rating.",
    image_url:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-35",
    name: "Solar Battery",
    category: "Solar",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "Battery storage options for solar power systems.",
    image_url:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-36",
    name: "Solar Mounting Structure",
    category: "Solar",
    unit: "set",
    price: 0,
    status: "Available on Request",
    description:
      "Mounting structures for rooftop or ground-mounted solar panels.",
    image_url:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-37",
    name: "DC Solar Cable",
    category: "Solar",
    unit: "per metre",
    price: 0,
    status: "Available on Request",
    description: "Solar cable sourced to required conductor size.",
    image_url:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-38",
    name: "Circuit Breaker",
    category: "Electrical",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description:
      "Circuit protection devices by current rating and pole configuration.",
    image_url:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-39",
    name: "Distribution Board",
    category: "Electrical",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "Distribution boards for electrical installations.",
    image_url:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-40",
    name: "LED Lights",
    category: "Electrical",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "Energy-efficient LED lighting options.",
    image_url:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-41",
    name: "Electrical Conduit",
    category: "Electrical",
    unit: "length",
    price: 0,
    status: "Available on Request",
    description: "Electrical conduit for cable protection and routing.",
    image_url:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=75",
  },
  {
    id: "zk-cat-42",
    name: "Sockets and Switches",
    category: "Electrical",
    unit: "each",
    price: 0,
    status: "Available on Request",
    description: "Electrical accessories in required styles and ratings.",
    image_url:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=75",
  },
];
/* Shared application state: products = current catalogue; cart = {id, qty} selections; usingDemo flags whether the fallback catalogue is active. Cart persistence is best-effort. */
let products = [],
  cart = [],
  usingDemo = false,
  remoteProductIds = new Set();
const byId = (id) => products.find((p) => String(p.id) === String(id));
let _t;
function debounceRender() {
  clearTimeout(_t);
  _t = setTimeout(render, 180);
}
try {
  cart = JSON.parse(localStorage.getItem("zk_cart") || "[]");
} catch (e) {
  cart = [];
}
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[
        c
      ])
  );
/* Sizes live inside the description as: [sizes: 20mm, 25mm, 32mm] so no database change is needed. */
const getSizes = (p) => {
  const m = String(p.description || "").match(/\[sizes:\s*([^\]]+)\]/i);
  return m ? m[1].split(",").map((x) => x.trim()).filter(Boolean) : [];
};
const cleanDesc = (p) =>
  String(p.description || "").replace(/\s*\[sizes:[^\]]*\]/i, "").trim();
let editingId = null;
const cash = (n) => "$" + Number(n || 0).toFixed(2);
/** Fetch active products ordered newest-first; fall back to demo data on failure * or an empty remote catalogue. Reconcile the saved cart against current IDs. */
async function load() {
  usingDemo = false;
  if (!products.length) {
    products = demo;
    render();
  }
  if (ready) {
    const { data, error } = await fetchProducts();
    if (!error && data?.length) {
      const liveIds = new Set(data.map((p) => String(p.id)));
      remoteProductIds = liveIds;
      products = data;
      cart = cart.filter((x) => byId(x.id));
      drawCart();
      render();
      return;
    }
  }
  usingDemo = true;
  remoteProductIds = new Set();
  products = demo;
  cart = cart.filter((x) => byId(x.id));
  drawCart();
  render();
}
/** Apply the current search/category/sort controls and rebuild product cards. * Product values are HTML-escaped before being inserted into the page. */
function render() {
  let q = (document.getElementById("search")?.value || "").toLowerCase(),
    c = document.getElementById("catFilter")?.value || "All categories",
    s = document.getElementById("sort")?.value || "featured";
  let a = products.filter(
    (p) =>
      (c === "All categories" || p.category === c) &&
      [p.name, p.category, p.description || ""]
        .join(" ")
        .toLowerCase()
        .includes(q)
  );
  if (s === "az") a.sort((x, y) => x.name.localeCompare(y.name));
  if (s === "featured")
    a.sort((x, y) => Number(!!y.featured) - Number(!!x.featured));
  document.getElementById("products").innerHTML = a.length
    ? a
        .map(
          (p) =>
            `<article class="product"><div class="pimg"><img loading="lazy" decoding="async" width="400" height="300" src="${esc( p.image_url || "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=75" )}" alt="${esc( p.name )}" onerror="this.remove()"><span class="tag">${ p.featured ? "Featured" : esc(p.category) }</span></div><div class="pbody"><div class="pcat">${esc( p.category )}</div><h3>${esc(p.name)}</h3><div class="desc">${esc( cleanDesc(p) || "Sourced on request for your project." )}</div>${ getSizes(p).length ? `<select class="sizesel" data-size-for="${esc(p.id)}" style="width:100%;margin:8px 0;padding:10px;border-radius:8px;border:1px solid #cbd5e1;font-size:14px">${getSizes(p).map((z) => `<option>${esc(z)}</option>`).join("")}</select>` : "" }<div class="pfoot"><div class="price">Price on Request</div><button class="add" type="button" data-add="${esc( p.id )}" ${p.status === "Out of Stock" ? "disabled" : ""}>${ p.status === "Out of Stock" ? "Out of stock" : "＋ Add" }</button></div></div></article>`
        )
        .join("")
    : '<div class="empty">No matching products. Contact us and we will source it for you.</div>';
}
/** Public catalogue/cart interface. chooseCat selects a category; add/qty * maintain quantities; drawCart persists and paints the order list; openCart * and closeCart control its drawer. */
function chooseCat(c) {
  document.getElementById("catFilter").value = c;
  render();
  document.getElementById("shop").scrollIntoView({ behavior: "instant", block: "start" });
}
function add(id) {
  const sel = [...document.querySelectorAll("select[data-size-for]")].find(
    (el) => el.dataset.sizeFor === String(id)
  );
  const size = sel ? sel.value : "";
  let x = cart.find((i) => i.id === id && (i.size || "") === size);
  if (x) x.qty++;
  else cart.push({ id, qty: 1, size });
  drawCart();
  toast("Added to order list");
}
function drawCart() {
  try {
    localStorage.setItem("zk_cart", JSON.stringify(cart));
  } catch (e) {}
  document.getElementById("cartCount").textContent = cart.reduce(
    (s, x) => s + x.qty,
    0
  );
  document.getElementById("cartItems").innerHTML = cart.length
    ? cart
        .map((x) => {
          let p = byId(x.id);
          if (!p) return "";
          return `<div class="line"><div><b>${esc(p.name)}${x.size ? " – " + esc(x.size) : ""}</b><small>${esc( p.unit )} · Price on Request</small><div class="qty"><button data-qty="${esc( x.id )}" data-size="${esc(x.size || "")}" data-d="-1">−</button>${x.qty}<button data-qty="${esc( x.id )}" data-size="${esc(x.size || "")}" data-d="1">＋</button></div></div><b>Quote</b></div>`;
        })
        .join("")
    : '<div class="empty">Your order list is empty.</div>';
  document.getElementById("total").textContent = "Confirmed quotation";
}
function qty(id, d, size = "") {
  let x = cart.find((y) => y.id === id && (y.size || "") === size);
  if (!x) return;
  x.qty += d;
  if (x.qty < 1) cart = cart.filter((y) => y !== x);
  drawCart();
}
function openCart() {
  if (ready) getDb().catch(() => {}); // warm the SDK while the customer fills the form
  document.getElementById("backdrop").classList.add("show");
  document.getElementById("drawer").classList.add("show");
}
function closeCart() {
  document.getElementById("backdrop").classList.remove("show");
  document.getElementById("drawer").classList.remove("show");
}
/** Validate the order form, optionally save via place_order, then prepare a * WhatsApp message. A successful RPC saves the request; demo mode does not. * The customer still needs to tap the WhatsApp link to send the message. */
async function submitOrder() {
  if (!cart.length) return alert("Add products to your order list first.");
  let name = document.getElementById("custName").value.trim(),
    area = document.getElementById("area").value.trim(),
    notes = document.getElementById("notes").value.trim(),
    phone = document.getElementById("custPhone").value.trim();
  if (name.length < 2 || area.length < 2)
    return alert("Enter your name and delivery area.");
  if (phone.replace(/\D/g, "").length < 9)
    return alert("Enter a phone number we can reach you on.");
  if (phone) notes = (notes ? notes + " | " : "") + "Phone: " + phone;
  const sizeNote = cart
    .filter((x) => x.size)
    .map((x) => (byId(x.id)?.name || x.id) + " " + x.size + " x " + x.qty)
    .join("; ");
  if (sizeNote) notes = (notes ? notes + " | " : "") + "Sizes: " + sizeNote;
  const merged = {};
  cart.forEach((x) => (merged[String(x.id)] = (merged[String(x.id)] || 0) + x.qty));
  let items = Object.entries(merged).map(([product_id, quantity]) => ({ product_id, quantity })),
    ref = "LOCAL-" + Date.now().toString().slice(-6),
    savedOnline = false;
  if (
    ready &&
    !usingDemo &&
    cart.every((x) => remoteProductIds.has(String(x.id)))
  ) {
    let d = null;
    try {
      d = await getDb();
    } catch (e) {}
    if (d) {
      let { data, error } = await d.rpc("place_order", {
        p_customer_name: name,
        p_delivery_area: area,
        p_notes: notes,
        p_items: items,
      });
      if (error) return alert("Order could not be saved: " + error.message);
      ref = data;
      savedOnline = true;
    }
  }
  let lines = cart
    .map((x) => {
      let p = byId(x.id);
      return `${p.name}${x.size ? " " + x.size : ""} x ${x.qty} — Price on Request`;
    })
    .join("\n");
  let msg = `Hello Zimukundi. Order/quote request ${ref}\nName: ${name}\nDelivery area: ${area}\n${lines}\nNotes: ${notes}\nPlease confirm availability, final prices and delivery charges.`;
  const wa = "https://wa.me/263776555375?text=" + encodeURIComponent(msg);
  cart = [];
  drawCart();
  document.getElementById(
    "cartItems"
  ).innerHTML = `<div class="done"><h3>Request received ✓</h3><p>Reference <b>${esc( ref )}</b>.<br>${ savedOnline ? "Your request has been saved." : "Send it on WhatsApp to complete your request." }</p><a class="btn gold full" href="${wa}" target="_blank" rel="noopener">Send on WhatsApp ↗</a></div>`;
}
/** Owner dashboard interface. A valid Supabase session is not sufficient by * itself: the user's UUID must also exist in admin_users. */
async function openAdmin() {
  document.getElementById("modalBack").classList.add("show");
  document.getElementById("admin").classList.add("show");
  if (!ready) return;
  try {
    await getDb();
  } catch (e) {
    return;
  }
  const { data } = await db.auth.getSession();
  if (data.session) {
    const { data: a } = await db
      .from("admin_users")
      .select("user_id")
      .eq("user_id", data.session.user.id)
      .maybeSingle();
    if (a) adminPanel();
  }
}
function closeAdmin() {
  document.getElementById("modalBack").classList.remove("show");
  document.getElementById("admin").classList.remove("show");
}
/** Authenticate with Supabase email/password, then enforce admin_users access. */
async function login() {
  let msg = document.getElementById("adminMsg");
  if (!ready) {
    msg.textContent =
      "Supabase is not configured. Add your project URL and anon key to this file, then redeploy.";
    return;
  }
  try {
    await getDb();
  } catch (e) {
    msg.textContent = "Could not load the sign-in library. Check your connection and try again.";
    return;
  }
  let { data, error } = await db.auth.signInWithPassword({
    email: document.getElementById("email").value,
    password: document.getElementById("password").value,
  });
  if (error) {
    msg.textContent = error.message;
    return;
  }
  let { data: admin } = await db
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!admin) {
    await db.auth.signOut();
    msg.textContent =
      "This account is not authorised as a store administrator.";
    return;
  }
  adminPanel();
}
/** Render the Products, Orders and Quotes tabs after admin authorisation. */
function adminPanel() {
  document.getElementById(
    "adminContent"
  ).innerHTML = `<div class="notice">Signed in. Catalogue changes are shared online.</div><div class="atabs"><button id="btnProducts" class="on" data-tab="Products">Products</button><button id="btnOrders" data-tab="Orders">Orders</button><button id="btnQuotes" data-tab="Quotes">Quotes</button></div><div id="tabProducts"><div class="adminGrid"><div class="field"><label>Product name</label><input id="pn"></div><div class="field"><label>Category</label><select id="pc"><option>Construction</option><option>Plumbing</option><option>Water & Irrigation</option><option>Electrical</option><option>Solar</option><option>General Hardware</option></select></div><div class="field"><label>Internal reference price (not shown publicly)</label><input id="pp" type="number" min="0" step="0.01" value="0"></div><div class="field"><label>Unit</label><input id="pu" placeholder="bag, each, metre"></div><div class="field"><label>Image URL (HTTPS)</label><input id="pi"></div><div class="field"><label>…or upload a photo</label><input id="pfile" type="file" accept="image/*"></div><div class="field"><label>Availability</label><select id="ps"><option>Available on Request</option><option>Out of Stock</option></select></div></div><div class="field"><label>Sizes (optional, separate with commas)</label><input id="psz" placeholder="20mm, 25mm, 32mm, 40mm"></div><div class="field"><label>Description</label><textarea id="pd"></textarea></div><label style="font-size:11px"><input id="pf" type="checkbox"> Feature this product</label><button id="saveBtn" class="btn dark full" style="margin-top:12px" onclick="saveProduct()">Add product</button><button id="cancelEdit" class="btn lightbtn full" style="margin-top:8px;display:none" onclick="resetForm()">Cancel edit</button><h4 style="color:var(--n)">Current catalogue</h4><div class="adminList" id="adminList"></div></div><div id="tabOrders" style="display:none"></div><div id="tabQuotes" style="display:none"></div><button class="btn lightbtn" style="margin-top:12px" onclick="logout()">Sign out</button>`;
  drawAdmin();
}
function drawAdmin() {
  let el = document.getElementById("adminList");
  if (!el) return;
  el.innerHTML = products
    .map(
      (p) =>
        `<div class="adminRow"><span><b>${esc(p.name)}</b>${p.status === "Out of Stock" ? " <small>(Out of stock)</small>" : ""}<br>${cash( p.price )} / ${esc(p.unit)}</span><span><button data-editfull="${esc( p.id )}">Edit</button> <button data-stock="${esc( p.id )}">${p.status === "Out of Stock" ? "Mark in stock" : "Mark out of stock"}</button> <button data-edit="${esc( p.id )}">Price</button> <button data-remove="${esc( p.id )}">Remove</button></span></div>`
    )
    .join("");
}
/** Update the in-memory catalogue without refetching every product. */
function updateProductLocally(row) {
  const key = String(row.id);
  const index = products.findIndex((p) => String(p.id) === key);
  if (index >= 0) products[index] = { ...products[index], ...row };
  else products.unshift(row);
  remoteProductIds.add(key);
  render();
  drawAdmin();
}

/** Resize large phone photos before upload to reduce upload time and storage. */
async function compressProductImage(file) {
  if (!file || !file.type.startsWith("image/") || !window.createImageBitmap) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const max = 1400;
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.8));
    return blob && blob.size < file.size
      ? new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" })
      : file;
  } catch (e) {
    return file;
  }
}

/** Insert a catalogue item. Optional photo uploads go to product-images; * the resulting public URL is stored in products.image_url. */
async function saveProduct() {
  const saveBtn = document.getElementById("saveBtn");
  if (saveBtn.disabled) return;
  let name = document.getElementById("pn").value.trim(),
    price = Number(document.getElementById("pp").value),
    unit = document.getElementById("pu").value.trim();
  if (!name || !unit || !Number.isFinite(price) || price < 0)
    return alert("Enter a product name, unit and valid internal reference price.");

  saveBtn.disabled = true;
  saveBtn.textContent = "Saving…";
  try {
    let imgUrl = document.getElementById("pi").value.trim();
    const f = document.getElementById("pfile").files[0];
    if (f) {
      const image = await compressProductImage(f);
      const path = "p-" + Date.now() + "-" + image.name.replace(/[^\w.]/g, "_");
      const up = await db.storage.from("product-images").upload(path, image, {
        contentType: image.type || f.type,
        cacheControl: "31536000",
        upsert: false
      });
      if (up.error) throw new Error("Image upload failed: " + up.error.message);
      imgUrl = db.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    }

    const row = {
      id: editingId || "zk-" + Date.now(),
      name,
      category: document.getElementById("pc").value,
      price,
      unit,
      status: document.getElementById("ps").value,
      description: (
        document.getElementById("pd").value.trim() +
        (document.getElementById("psz").value.trim()
          ? " [sizes: " + document.getElementById("psz").value.trim() + "]" : "")
      ).trim(),
      image_url: imgUrl || null,
      featured: document.getElementById("pf").checked,
      active: true
    };
    const wasEdit = !!editingId;
    let error;
    if (wasEdit && remoteProductIds.has(String(editingId))) {
      const { id, ...rest } = row;
      rest.updated_at = new Date().toISOString();
      ({ error } = await db.from("products").update(rest).eq("id", editingId));
    } else {
      ({ error } = await db.from("products").insert(row));
    }
    if (error) throw new Error(error.message);

    updateProductLocally(row);
    resetForm();
    toast(wasEdit ? "Product updated" : "Product added");
  } catch (error) {
    alert(error.message || "Could not save product.");
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = editingId ? "Save changes" : "Add product";
  }
}
/** Load a product into the admin form for editing. */
function editProduct(id) {
  const p = byId(id);
  if (!p) return;
  editingId = p.id;
  const set = (i, v) => (document.getElementById(i).value = v ?? "");
  set("pn", p.name);
  set("pc", p.category);
  set("pp", p.price || 0);
  set("pu", p.unit);
  set("pi", p.image_url || "");
  set("ps", p.status === "Out of Stock" ? "Out of Stock" : "Available on Request");
  set("pd", cleanDesc(p));
  set("psz", getSizes(p).join(", "));
  document.getElementById("pf").checked = !!p.featured;
  document.getElementById("pfile").value = "";
  document.getElementById("saveBtn").textContent = "Save changes";
  document.getElementById("cancelEdit").style.display = "";
  document.getElementById("pn").scrollIntoView({ behavior: "instant", block: "center" });
}
function resetForm() {
  editingId = null;
  ["pn", "pu", "pi", "pd", "psz"].forEach((i) => (document.getElementById(i).value = ""));
  document.getElementById("pp").value = 0;
  document.getElementById("pf").checked = false;
  document.getElementById("pfile").value = "";
  document.getElementById("saveBtn").textContent = "Add product";
  document.getElementById("cancelEdit").style.display = "none";
}
/** Flip a product between Available on Request and Out of Stock. */
async function toggleStock(id) {
  const p = byId(id);
  if (!p) return;
  const status = p.status === "Out of Stock" ? "Available on Request" : "Out of Stock";
  let error;
  if (remoteProductIds.has(String(id))) {
    ({ error } = await db.from("products").update({
      status, updated_at: new Date().toISOString()
    }).eq("id", id));
  } else {
    ({ error } = await db.from("products").insert({
      id: p.id, name: p.name, category: p.category, price: p.price || 0,
      unit: p.unit, status, description: p.description || "",
      image_url: p.image_url || null, featured: !!p.featured, active: true
    }));
  }
  if (error) return alert(error.message);
  updateProductLocally({ ...p, status });
}
/** Tap a product photo to open it large; tap the photo again to zoom in. */
(function () {
  const st = document.createElement("style");
  st.textContent = ".pimg img{cursor:zoom-in}#zoomBox{position:fixed;inset:0;background:rgba(0,0,0,.92);z-index:99999;overflow:auto;display:none;-webkit-overflow-scrolling:touch}#zoomBox.show{display:block}#zoomBox img{display:block;width:100%;max-width:100%;margin:auto;position:relative;top:50%;transform:translateY(-50%);cursor:zoom-in}#zoomBox.in img{width:250%;max-width:none;top:0;transform:none;cursor:zoom-out}#zoomClose{position:fixed;top:12px;right:14px;z-index:100000;background:#fff;border:0;border-radius:50%;width:42px;height:42px;font-size:26px;line-height:1;display:none}#zoomBox.show+#zoomClose{display:block}";
  document.head.appendChild(st);
  const box = document.createElement("div");
  box.id = "zoomBox";
  box.innerHTML = "<img alt=''>";
  const x = document.createElement("button");
  x.id = "zoomClose";
  x.type = "button";
  x.textContent = "×";
  document.body.appendChild(box);
  document.body.appendChild(x);
  const close = () => { box.classList.remove("show", "in"); };
  x.addEventListener("click", close);
  box.addEventListener("click", (e) => {
    if (e.target.tagName === "IMG") box.classList.toggle("in");
    else close();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  document.addEventListener("click", (e) => {
    const im = e.target.closest(".pimg img");
    if (!im) return;
    box.querySelector("img").src = im.src;
    box.classList.remove("in");
    box.classList.add("show");
  });
})();
/** Change only the selected product's USD price and update timestamp. */
async function editPrice(id) {
  let p = products.find((x) => String(x.id) === String(id)),
    v = prompt("New USD price for " + p.name, p.price);
  if (v === null) return;
  let price = Number(v);
  if (!Number.isFinite(price) || price <= 0)
    return alert("Enter a valid price.");
  let { error } = await db
    .from("products")
    .update({ price, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return alert(error.message);
  updateProductLocally({ ...p, price });
}
/** Soft-delete a product by setting active=false; historical order references * are therefore not destroyed. */
async function removeProduct(id) {
  if (!confirm("Remove this product from the online catalogue?")) return;
  let { error } = await db
    .from("products")
    .update({ active: false })
    .eq("id", id);
  if (error) return alert(error.message);
  products = products.filter((p) => String(p.id) !== String(id));
  remoteProductIds.delete(String(id));
  render();
  drawAdmin();
}
async function logout() {
  await db.auth.signOut();
  document.getElementById("adminContent").innerHTML =
    '<div class="notice">Signed out.</div><div class="field"><label>Owner email</label><input id="email" type="email"></div><div class="field"><label>Password</label><input id="password" type="password"></div><button class="btn dark full" onclick="login()">Sign in securely</button><p class="hint" id="adminMsg"></p>';
}
function toast(t) {
  const e = document.getElementById("toast");
  e.textContent = t;
  e.classList.add("show");
  clearTimeout(e._t);
  e._t = setTimeout(() => e.classList.remove("show"), 1600);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-add],[data-qty],[data-edit],[data-editfull],[data-stock],[data-remove]");
  if (!b) return;
  const d = b.dataset;
  if (d.add) add(d.add);
  else if (d.qty) qty(d.qty, Number(d.d), d.size || "");
  else if (d.edit) editPrice(d.edit);
  else if (d.editfull) editProduct(d.editfull);
  else if (d.stock) toggleStock(d.stock);
  else if (d.remove) removeProduct(d.remove);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeCart();
    closeAdmin();
  }
  if (e.key === "Enter" && e.target.id === "password") login();
});
document
  .querySelectorAll(".mobile a")
  .forEach((a) =>
    a.addEventListener("click", () =>
      document.querySelector(".mobile").classList.remove("open")
    )
  );
/* PROJECT GALLERY DATA Add entries as {img: 'https://...', title: 'Project description'}. Images may also be embedded data URLs, as in the current bundled example. */
// Add your real project photos here: {img:'https://...',title:'House build, Mutare'}
const PROJECTS = [
  {
    img: "project-1.webp",
    title: "Water storage tanks and plumbing, Rukweza, Nyazura",
  },
  {
    img: "project-2.webp",
    title: "Solar pump controller installation, Rukweza, Nyazura",
  },
];
(function () {
  if (!PROJECTS.length) return;
  document.getElementById("projects").style.display = "";
  document.getElementById("gallery").innerHTML = PROJECTS.map(
    (x) =>
      `<figure><img loading="lazy" src="${esc(x.img)}" alt="${esc( x.title )}"><figcaption>${esc(x.title)}</figcaption></figure>`
  ).join("");
})();
/** Validate and optionally store a quotation request, then create a WhatsApp * message. The visitor must tap the link to send the message and attach files. */
async function submitQuote() {
  const v = (i) => document.getElementById(i).value.trim(),
    n = v("qn"),
    ph = v("qp"),
    l = v("ql"),
    d = v("qd");
  if (n.length < 2 || ph.length < 5 || l.length < 2 || d.length < 5)
    return alert("Please fill in all fields.");
  if (ready) {
    try {
      await (await getDb())
        .from("quote_requests")
        .insert({ customer_name: n, phone: ph, location: l, details: d });
    } catch (e) {}
  }
  const msg = `Hello Zimukundi. Quotation request\nName: ${n}\nPhone: ${ph}\nSite: ${l}\n\nMaterials:\n${d}`;
  document.getElementById(
    "qform"
  ).innerHTML = `<div class="done"><h3>Almost done ✓</h3><p>Tap below to send your request on WhatsApp, and attach any BOQ file there.</p><a class="btn gold" href="https://wa.me/263776555375?text=${encodeURIComponent( msg )}" target="_blank" rel="noopener">Send on WhatsApp ↗</a></div>`;
}
/** Switch dashboard tabs; inbox data is fetched only when its tab is opened. */
function adminTab(t) {
  ["Products", "Orders", "Quotes"].forEach((n) => {
    document.getElementById("tab" + n).style.display = n === t ? "" : "none";
    document.getElementById("btn" + n).classList.toggle("on", n === t);
  });
  if (t === "Orders") loadInbox("orders");
  if (t === "Quotes") loadInbox("quote_requests");
}
/** Load up to 100 newest orders or quote requests for the signed-in admin. * The status buttons below update the selected row in Supabase. */
async function loadInbox(t) {
  const el = document.getElementById(
    t === "orders" ? "tabOrders" : "tabQuotes"
  );
  el.innerHTML = '<p class="hint">Loading…</p>';
  const { data, error } = await db
    .from(t)
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) {
    el.innerHTML =
      '<p class="hint">Could not load: ' + esc(error.message) + "</p>";
    return;
  }
  if (!data.length) {
    el.innerHTML = '<p class="hint">Nothing here yet.</p>';
    return;
  }
  el.innerHTML = data
    .map((r) => {
      const ph = (
          r.customer_phone ||
          r.phone ||
          ((r.notes || "").match(/Phone:\s*([+\d ]{7,})/) || [])[1] ||
          ""
        ).trim(),
        digits = ph.replace(/\D/g, "").replace(/^0/, "263"),
        st = r.status || "New",
        where = r.customer_city || r.delivery_area || r.location || "",
        what =
          t === "orders"
            ? [
                r.product_name,
                r.total_price != null ? cash(r.total_price) : "",
                r.notes,
              ]
                .filter(Boolean)
                .join(" · ")
            : r.details || "";
      return `<div class="inbox"><div class="ih"><b>${esc( r.customer_name || "" )}</b><span class="st st${esc(st.replace(/\W/g, ""))}">${esc( st )}</span></div><div class="im">${esc( new Date(r.created_at).toLocaleString() )}${where ? " · " + esc(where) : ""}</div><div class="ib">${esc( what )}</div><div class="ia">${ ph ? `<a href="tel:${esc( ph )}">Call</a><a href="https://wa.me/${digits}" target="_blank" rel="noopener">WhatsApp</a>` : "" }${["New", "Contacted", "Delivered"] .filter((x) => x !== st) .map( (x) => `<button data-st="${x}" data-t="${t}" data-id="${esc( r.id )}">Mark ${x}</button>` ) .join("")}</div></div>`;
    })
    .join("");
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-tab],[data-st]");
  if (!b) return;
  if (b.dataset.tab) return adminTab(b.dataset.tab);
  const { error } = await db
    .from(b.dataset.t)
    .update({ status: b.dataset.st })
    .eq("id", b.dataset.id);
  if (error) return alert("Could not update: " + error.message);
  loadInbox(b.dataset.t);
});
/* Bootstrap: update copyright year, restore/render saved cart, then load the remote catalogue (or demo fallback). */
document.getElementById("year").textContent = new Date().getFullYear();
drawCart();
load();
document.getElementById("qform")?.addEventListener("focusin", () => { if (ready) getDb().catch(() => {}); }, { once: true });
