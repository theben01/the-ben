/* ================================================
   BEN AND CØ — Product Manager
   Handles: fetching, filtering, searching products from Firestore
   ================================================ */

import {
  db,
  collection,
  getDocs,
  getDoc,
  doc,
  query,
  where,
  orderBy,
  limit,
  Timestamp
} from './firebase.js';

// ── Seed products (shown if Firestore is empty) ──
export const seedProducts = [
  {
    id: 'prod-001',
    name: 'Samsung Galaxy A35 5G',
    description: '6.6" Super AMOLED display, 50MP camera, 5000mAh battery, 128GB storage. Experience flagship features at an incredible price.',
    price: 54900,
    originalPrice: 64900,
    category: 'Electronics',
    subcategory: 'Smartphones',
    badge: '15% OFF',
    emoji: '📱',
    stock: 25,
    sellerName: 'TechZone Colombo',
    sellerId: 'seller-001',
    rating: 4.7,
    reviews: 128,
    images: [],
    features: ['6.6" Super AMOLED 120Hz', '50MP Triple Camera', '5000mAh Battery', 'IP67 Water Resistant'],
    tags: ['samsung', 'phone', 'smartphone', '5g']
  },
  {
    id: 'prod-002',
    name: 'Philips Air Fryer HD9200',
    description: 'Rapid Air technology for healthy frying with little to no oil. 4.1L capacity, perfect for families. Digital touch interface.',
    price: 12500,
    originalPrice: 17000,
    category: 'Home Goods',
    subcategory: 'Kitchen Appliances',
    badge: '26% OFF',
    emoji: '🍳',
    stock: 18,
    sellerName: 'Home Nest LK',
    sellerId: 'seller-003',
    rating: 4.8,
    reviews: 89,
    images: [],
    features: ['4.1L Capacity', 'Rapid Air Technology', 'Touch Controls', 'Dishwasher Safe'],
    tags: ['air fryer', 'kitchen', 'appliance', 'philips']
  },
  {
    id: 'prod-003',
    name: 'Ceylon Premium Tea 500g',
    description: 'Hand-picked from the hills of Nuwara Eliya, this premium Ceylon tea offers a rich, aromatic experience. 100% pure, no additives.',
    price: 1850,
    originalPrice: 2400,
    category: 'Local Specialties',
    subcategory: 'Tea & Spices',
    badge: '23% OFF',
    emoji: '🍵',
    stock: 150,
    sellerName: 'Ceylon Organics',
    sellerId: 'seller-004',
    rating: 4.9,
    reviews: 342,
    images: [],
    features: ['100% Pure Ceylon', 'Hand-picked', 'Nuwara Eliya Origin', 'Sealed Fresh'],
    tags: ['tea', 'ceylon', 'organic', 'premium']
  },
  {
    id: 'prod-004',
    name: 'Casio G-Shock GA-2100',
    description: 'The iconic octagonal bezel with carbon core guard structure. Shock resistant, 200M water resistant, world time, and more.',
    price: 18500,
    originalPrice: 24000,
    category: 'Fashion',
    subcategory: 'Watches & Accessories',
    badge: '23% OFF',
    emoji: '⌚',
    stock: 12,
    sellerName: 'TechZone Colombo',
    sellerId: 'seller-001',
    rating: 4.8,
    reviews: 67,
    images: [],
    features: ['Carbon Core Guard', 'Shock Resistant', '200M Water Resistant', 'World Time'],
    tags: ['casio', 'watch', 'g-shock', 'accessories']
  },
  {
    id: 'prod-005',
    name: 'Apple iPhone 15 128GB',
    description: 'Dynamic Island, 48MP Main camera, A16 Bionic chip, USB-C. The most advanced iPhone yet.',
    price: 289000,
    originalPrice: 319000,
    category: 'Electronics',
    subcategory: 'Smartphones',
    badge: '9% OFF',
    emoji: '📱',
    stock: 8,
    sellerName: 'Mobile World SL',
    sellerId: 'seller-005',
    rating: 4.9,
    reviews: 256,
    images: [],
    features: ['6.1" OLED Display', '48MP Main Camera', 'A16 Bionic Chip', 'USB-C'],
    tags: ['apple', 'iphone', 'smartphone', '5g']
  },
  {
    id: 'prod-006',
    name: 'Panasonic Rice Cooker 1.8L',
    description: 'Advanced fuzzy logic technology for perfect rice every time. 1.8L capacity, non-stick inner pan, keep warm function.',
    price: 14500,
    originalPrice: 18900,
    category: 'Home Goods',
    subcategory: 'Kitchen Appliances',
    badge: '23% OFF',
    emoji: '🍚',
    stock: 22,
    sellerName: 'Kitchen King LK',
    sellerId: 'seller-007',
    rating: 4.6,
    reviews: 145,
    images: [],
    features: ['Fuzzy Logic', '1.8L Capacity', 'Non-stick Pan', 'Keep Warm 12h'],
    tags: ['rice cooker', 'kitchen', 'panasonic', 'appliance']
  },
  {
    id: 'prod-007',
    name: 'Handloom Batik Shirt',
    description: 'Authentic Sri Lankan handloom batik shirt. 100% cotton, hand-dyed using traditional techniques. Each piece is unique.',
    price: 3200,
    originalPrice: 4500,
    category: 'Fashion',
    subcategory: 'Clothing',
    badge: '29% OFF',
    emoji: '👔',
    stock: 45,
    sellerName: 'Batik & Beyond',
    sellerId: 'seller-006',
    rating: 4.8,
    reviews: 78,
    images: [],
    features: ['100% Cotton', 'Hand-dyed', 'Traditional Design', 'Machine Washable'],
    tags: ['batik', 'shirt', 'handloom', 'sri lanka']
  },
  {
    id: 'prod-008',
    name: 'Ceylon Cinnamon Sticks 250g',
    description: 'True Ceylon cinnamon (Cinnamomum verum) from Sri Lanka. Sweet, delicate flavor unlike cassia. Organic certified.',
    price: 1200,
    originalPrice: 1600,
    category: 'Local Specialties',
    subcategory: 'Tea & Spices',
    badge: '25% OFF',
    emoji: '🌿',
    stock: 80,
    sellerName: 'Spice Route LK',
    sellerId: 'seller-008',
    rating: 4.9,
    reviews: 203,
    images: [],
    features: ['True Ceylon Cinnamon', 'Organic Certified', '250g Pack', 'Pure Cinnamomum Verum'],
    tags: ['cinnamon', 'spice', 'organic', 'ceylon']
  },
  {
    id: 'prod-009',
    name: 'Sony WH-CH720N Headphones',
    description: 'Wireless noise cancelling headphones with 35-hour battery life. Quick charge, multi-point connection, lightweight design.',
    price: 24500,
    originalPrice: 32900,
    category: 'Electronics',
    subcategory: 'Audio',
    badge: '26% OFF',
    emoji: '🎧',
    stock: 15,
    sellerName: 'Sound Systems SL',
    sellerId: 'seller-009',
    rating: 4.5,
    reviews: 92,
    images: [],
    features: ['Active Noise Cancelling', '35h Battery', 'Quick Charge 3min', 'Multipoint'],
    tags: ['sony', 'headphones', 'wireless', 'audio']
  },
  {
    id: 'prod-010',
    name: 'Traditional Clay Pot Set',
    description: 'Handcrafted clay cooking pots, set of 3. Perfect for authentic Sri Lankan curries. Natural, lead-free glazing.',
    price: 2800,
    originalPrice: 3800,
    category: 'Home Goods',
    subcategory: 'Cookware',
    badge: '26% OFF',
    emoji: '🏺',
    stock: 30,
    sellerName: 'Home Nest LK',
    sellerId: 'seller-003',
    rating: 4.7,
    reviews: 56,
    images: [],
    features: ['Set of 3 Sizes', 'Handcrafted', 'Lead-free Glaze', 'Stovetop Safe'],
    tags: ['clay pot', 'cookware', 'traditional', 'kitchen']
  },
  {
    id: 'prod-011',
    name: 'Sri Lankan Saree - Kandyan',
    description: 'Authentic Kandyan-style saree with traditional designs. Includes blouse piece. Perfect for weddings and special occasions.',
    price: 8900,
    originalPrice: 12000,
    category: 'Fashion',
    subcategory: 'Clothing',
    badge: '26% OFF',
    emoji: '🥻',
    stock: 18,
    sellerName: 'Sari Palace',
    sellerId: 'seller-002',
    rating: 4.9,
    reviews: 112,
    images: [],
    features: ['Kandyan Style', 'Includes Blouse Piece', 'Traditional Design', 'Premium Fabric'],
    tags: ['saree', 'kandyan', 'traditional', 'wedding']
  },
  {
    id: 'prod-012',
    name: 'Organic Virgin Coconut Oil 1L',
    description: 'Cold-pressed virgin coconut oil from organic Sri Lankan coconuts. Perfect for cooking, skincare, and haircare.',
    price: 1850,
    originalPrice: 2400,
    category: 'Local Specialties',
    subcategory: 'Health & Wellness',
    badge: '23% OFF',
    emoji: '🥥',
    stock: 60,
    sellerName: 'Ceylon Organics',
    sellerId: 'seller-004',
    rating: 4.8,
    reviews: 178,
    images: [],
    features: ['Cold-pressed', 'Organic Certified', '1L Bottle', 'Multi-purpose'],
    tags: ['coconut oil', 'organic', 'virgin', 'health']
  }
];

// ── In-memory cache ──
let productsCache = null;
let lastFetch = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Fetch all products from Firestore (with cache + seed fallback)
 */
export async function fetchProducts(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && productsCache && (now - lastFetch) < CACHE_TTL) {
    return [...productsCache];
  }

  try {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);

    if (!snap.empty) {
      productsCache = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      lastFetch = now;
      return [...productsCache];
    }
  } catch (err) {
    console.warn('Firestore products fetch failed, using seed data:', err);
  }

  // Fallback to seed data
  productsCache = [...seedProducts];
  lastFetch = now;
  return [...productsCache];
}

/**
 * Fetch a single product by ID
 */
export async function fetchProduct(id) {
  // Check cache first
  if (productsCache) {
    const cached = productsCache.find(p => p.id === id);
    if (cached) return { ...cached };
  }

  try {
    const snap = await getDoc(doc(db, 'products', id));
    if (snap.exists()) return { id: snap.id, ...snap.data() };
  } catch (err) {
    console.warn('Firestore product fetch failed:', err);
  }

  // Fallback to seed
  const seed = seedProducts.find(p => p.id === id);
  return seed ? { ...seed } : null;
}

/**
 * Fetch products by category
 */
export async function fetchByCategory(category) {
  const all = await fetchProducts();
  if (category === 'all' || !category) return all;
  return all.filter(p => p.category === category);
}

/**
 * Search products by keyword
 */
export async function searchProducts(keyword) {
  const all = await fetchProducts();
  if (!keyword || keyword.trim() === '') return all;

  const k = keyword.toLowerCase().trim();
  return all.filter(p => {
    const nameMatch = p.name?.toLowerCase().includes(k);
    const descMatch = p.description?.toLowerCase().includes(k);
    const catMatch = p.category?.toLowerCase().includes(k);
    const tagMatch = p.tags?.some(t => t.toLowerCase().includes(k));
    const sellerMatch = p.sellerName?.toLowerCase().includes(k);
    return nameMatch || descMatch || catMatch || tagMatch || sellerMatch;
  });
}

/**
 * Get featured / hot deals (products with biggest discount)
 */
export async function fetchHotDeals(limitCount = 8) {
  const all = await fetchProducts();
  return all
    .filter(p => p.originalPrice && p.price < p.originalPrice)
    .sort((a, b) => {
      const discA = ((a.originalPrice - a.price) / a.originalPrice);
      const discB = ((b.originalPrice - b.price) / b.originalPrice);
      return discB - discA;
    })
    .slice(0, limitCount);
}

/**
 * Get related products (same category, excluding current)
 */
export async function fetchRelated(productId, limitCount = 4) {
  const all = await fetchProducts();
  const current = all.find(p => p.id === productId);
  if (!current) return all.slice(0, limitCount);

  return all
    .filter(p => p.id !== productId && p.category === current.category)
    .slice(0, limitCount);
}

/**
 * Get distinct categories
 */
export async function fetchCategories() {
  const all = await fetchProducts();
  const cats = [...new Set(all.map(p => p.category).filter(Boolean))];
  return cats;
}

/**
 * Format price as Rs. X,XXX
 */
export function formatPrice(price) {
  const num = typeof price === 'string' ? parseFloat(price.replace(/[^0-9.]/g, '')) : price;
  if (isNaN(num)) return 'Rs. ---';
  return `Rs. ${num.toLocaleString('en-LK', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

/**
 * Calculate discount percentage
 */
export function getDiscountPercent(original, current) {
  if (!original || !current || original <= current) return 0;
  return Math.round(((original - current) / original) * 100);
}
