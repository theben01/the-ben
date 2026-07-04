/* ================================================
   BEN AND CØ — Shopping Cart Manager
   Handles: local cart + Firestore sync, quantities, totals
   ================================================ */

import {
  db,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  serverTimestamp,
  Timestamp
} from './firebase.js';
import { currentUser } from './auth.js';
import { showToast } from './main.js';

// ── Cart state ──
let cart = [];
const CART_KEY = 'benandco_cart';

/**
 * Get cart items (from localStorage or Firestore)
 */
export function getCart() {
  return [...cart];
}

/**
 * Get total item count in cart
 */
export function getCartCount() {
  return cart.reduce((sum, item) => sum + (item.qty || 1), 0);
}

/**
 * Get cart total price in cents (to avoid float issues)
 */
export function getCartTotal() {
  return cart.reduce((sum, item) => {
    const price = parseFloat(item.price) || 0;
    const qty = item.qty || 1;
    return sum + (price * qty);
  }, 0);
}

/**
 * Load cart from localStorage (and optionally sync from Firestore)
 */
export async function loadCart() {
  try {
    const saved = localStorage.getItem(CART_KEY);
    if (saved) {
      cart = JSON.parse(saved);
    }

    // If logged in, merge with Firestore cart
    if (currentUser) {
      const snap = await getDoc(doc(db, 'carts', currentUser.uid));
      if (snap.exists()) {
        const dbCart = snap.data().items || [];
        // Merge: Firestore cart takes precedence
        const merged = mergeCarts(cart, dbCart);
        cart = merged;
        await saveCartToFirestore();
      }
    }

    updateCartBadge();
    return cart;
  } catch (err) {
    console.error('Cart load error:', err);
    return cart;
  }
}

/**
 * Merge two carts: prefer higher quantities for same product
 */
function mergeCarts(local, remote) {
  const map = new Map();
  [...local, ...remote].forEach(item => {
    const key = item.id || item.productId;
    if (map.has(key)) {
      const existing = map.get(key);
      existing.qty = Math.max(existing.qty || 1, item.qty || 1);
    } else {
      map.set(key, { ...item });
    }
  });
  return Array.from(map.values());
}

/**
 * Save cart to localStorage
 */
function saveCartLocal() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

/**
 * Save cart to Firestore (if logged in)
 */
async function saveCartToFirestore() {
  if (!currentUser) return;
  try {
    await setDoc(doc(db, 'carts', currentUser.uid), {
      items: cart,
      updatedAt: serverTimestamp()
    });
  } catch (err) {
    console.error('Cart sync error:', err);
  }
}

/**
 * Persist cart everywhere
 */
async function persistCart() {
  saveCartLocal();
  await saveCartToFirestore();
  updateCartBadge();
}

/**
 * Add a product to cart
 * @param {Object} product - { id, name, price, image, sellerName }
 */
export async function addToCart(product) {
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
    showToast(`${product.name} quantity updated (${existing.qty})`, 'info');
  } else {
    cart.push({ ...product, qty: 1, addedAt: new Date().toISOString() });
    showToast(`${product.name} added to cart`, 'success');
  }
  await persistCart();
}

/**
 * Remove item from cart
 */
export async function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  await persistCart();
  showToast('Item removed from cart', 'info');
}

/**
 * Update item quantity
 */
export async function updateQty(productId, qty) {
  if (qty < 1) {
    await removeFromCart(productId);
    return;
  }
  const item = cart.find(i => i.id === productId);
  if (item) {
    item.qty = qty;
    await persistCart();
  }
}

/**
 * Clear entire cart
 */
export async function clearCart() {
  cart = [];
  saveCartLocal();
  if (currentUser) {
    try {
      await setDoc(doc(db, 'carts', currentUser.uid), { items: [], updatedAt: serverTimestamp() });
    } catch (err) {
      console.error('Clear cart error:', err);
    }
  }
  updateCartBadge();
}

/**
 * Update cart badge in navbar
 */
export function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-badge');
  const count = getCartCount();
  badges.forEach(badge => {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  });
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
 * Create an order from the current cart
 */
export async function createOrder(orderData) {
  if (cart.length === 0) throw new Error('Cart is empty');

  const order = {
    userId: currentUser?.uid || 'guest',
    userEmail: currentUser?.email || orderData.email || '',
    userName: orderData.fullName || currentUser?.displayName || '',
    items: cart.map(item => ({
      productId: item.id,
      name: item.name,
      price: item.price,
      qty: item.qty || 1,
      image: item.image || '',
      sellerName: item.sellerName || ''
    })),
    shipping: {
      fullName: orderData.fullName,
      phone: orderData.phone,
      address: orderData.address,
      city: orderData.city,
      district: orderData.district,
      notes: orderData.notes || ''
    },
    payment: {
      method: orderData.paymentMethod || 'cod',
      status: 'pending'
    },
    totals: {
      subtotal: getCartTotal(),
      shipping: orderData.shippingCost || 300,
      discount: orderData.discount || 0,
      total: getCartTotal() + (orderData.shippingCost || 300) - (orderData.discount || 0)
    },
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  const docRef = await addDoc(collection(db, 'orders'), order);

  // Clear cart after successful order
  await clearCart();

  return { orderId: docRef.id, ...order };
}

// ── Initialize on load ──
document.addEventListener('DOMContentLoaded', () => {
  loadCart();
});
