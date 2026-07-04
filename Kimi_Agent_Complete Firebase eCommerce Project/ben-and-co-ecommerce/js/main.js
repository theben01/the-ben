/* ================================================
   BEN AND CØ — Main Shared Utilities
   Toast, mobile nav, header scroll, helpers
   ================================================ */

import { initAuth } from './auth.js';
import { loadCart, updateCartBadge } from './cart.js';

// ── Initialize everything on page load ──
document.addEventListener('DOMContentLoaded', () => {
  initAuth();
  loadCart();
  initHeaderScroll();
  initMobileNav();
  initSmoothScroll();
  hidePageLoader();
});

/**
 * Show a toast notification
 * @param {string} msg - message text
 * @param {string} type - 'success' | 'info' | 'error'
 * @param {number} duration - ms to show (default 3500)
 */
export function showToast(msg, type = 'info', duration = 3500) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const colors = {
    success: { bg: '#22C55E', icon: '✓' },
    info: { bg: '#1565C0', icon: 'ℹ' },
    error: { bg: '#EF4444', icon: '✕' }
  };

  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span style="font-weight:800">${colors[type]?.icon || '•'}</span> ${msg}`;
  container.appendChild(t);

  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 300);
  }, duration);
}

/**
 * Header scroll shadow effect
 */
function initHeaderScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });
}

/**
 * Mobile navigation toggle
 */
function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  if (!hamburger) return;

  hamburger.addEventListener('click', () => {
    const nav = document.getElementById('mobile-nav');
    const icon = document.getElementById('ham-icon');
    if (!nav) return;

    const isOpen = nav.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));

    if (icon) {
      icon.innerHTML = isOpen
        ? '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'
        : '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>';
    }
  });
}

/**
 * Smooth scroll for anchor links
 */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Close mobile nav if open
        const nav = document.getElementById('mobile-nav');
        if (nav) nav.classList.remove('open');
      }
    });
  });
}

/**
 * Hide page loader when DOM is ready
 */
function hidePageLoader() {
  const loader = document.getElementById('page-loader');
  if (loader) {
    setTimeout(() => {
      loader.classList.add('hidden');
      setTimeout(() => loader.remove(), 300);
    }, 200);
  }
}

// ── Expose helpers to window for inline handlers ──
window.showToast = showToast;

/**
 * Toggle mobile nav (for inline onclick)
 */
window.toggleMobileNav = function () {
  const nav = document.getElementById('mobile-nav');
  if (nav) nav.classList.toggle('open');
};

/**
 * Close mobile nav
 */
window.closeMobileNav = function () {
  const nav = document.getElementById('mobile-nav');
  if (nav) nav.classList.remove('open');
};

/**
 * Format price consistently
 */
window.formatPrice = function (price) {
  const num = typeof price === 'string' ? parseFloat(price.replace(/[^0-9.]/g, '')) : price;
  if (isNaN(num)) return 'Rs. ---';
  return `Rs. ${num.toLocaleString('en-LK', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

/**
 * Debounce helper
 */
export function debounce(fn, ms = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

/**
 * Throttle helper
 */
export function throttle(fn, ms = 100) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= ms) {
      last = now;
      fn(...args);
    }
  };
}

/**
 * Generate a random order ID
 */
export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
}

/**
 * Format date nicely
 */
export function formatDate(date) {
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString('en-LK', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
}

/**
 * Deep clone an object
 */
export function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}
