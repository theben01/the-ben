/* ================================================
   BEN AND CØ — Authentication State Manager
   Handles: user state, UI updates, protected routes
   ================================================ */

import {
  auth, db,
  onAuthStateChanged,
  signOut,
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from './firebase.js';

// ── Global auth state ──
export let currentUser = null;
export let userProfile = null;
export let isAdmin = false;

const authCallbacks = [];

/**
 * Subscribe to auth state changes
 * @param {Function} cb - callback(user, profile, adminFlag)
 */
export function onAuthChange(cb) {
  authCallbacks.push(cb);
  if (currentUser !== undefined) {
    cb(currentUser, userProfile, isAdmin);
  }
}

/**
 * Initialize auth listener. Call once on every page.
 */
export function initAuth() {
  onAuthStateChanged(auth, async (user) => {
    currentUser = user;

    if (user) {
      // Fetch user profile from Firestore
      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) {
          userProfile = snap.data();
        } else {
          // Create user document if missing
          userProfile = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || '',
            photoURL: user.photoURL || '',
            phone: '',
            address: '',
            city: '',
            district: '',
            role: 'customer',
            createdAt: serverTimestamp()
          };
          await setDoc(doc(db, 'users', user.uid), userProfile);
        }
        isAdmin = userProfile.role === 'admin';
      } catch (err) {
        console.error('Auth profile error:', err);
        userProfile = null;
        isAdmin = false;
      }
    } else {
      userProfile = null;
      isAdmin = false;
    }

    // Notify all subscribers
    authCallbacks.forEach(cb => cb(currentUser, userProfile, isAdmin));

    // Update UI
    updateAuthUI();
  });
}

/**
 * Update all auth-related UI elements
 */
export function updateAuthUI() {
  // Login button
  const loginBtn = document.getElementById('btn-login');
  const mobileLoginBtn = document.getElementById('mobile-login-btn');
  const userMenu = document.getElementById('user-menu');
  const adminNav = document.getElementById('admin-nav-link');

  if (currentUser) {
    // Hide login, show user menu
    if (loginBtn) loginBtn.classList.add('hidden');
    if (mobileLoginBtn) mobileLoginBtn.classList.add('hidden');
    if (userMenu) userMenu.classList.remove('hidden');

    // Update user display
    const userNameEl = document.getElementById('user-name');
    const userAvatarEl = document.getElementById('user-avatar');
    const displayName = currentUser.displayName || currentUser.email?.split('@')[0] || 'User';

    if (userNameEl) userNameEl.textContent = displayName;
    if (userAvatarEl) {
      if (currentUser.photoURL) {
        userAvatarEl.src = currentUser.photoURL;
        userAvatarEl.classList.remove('hidden');
        const fallback = document.getElementById('user-avatar-fallback');
        if (fallback) fallback.classList.add('hidden');
      } else {
        userAvatarEl.classList.add('hidden');
        const fallback = document.getElementById('user-avatar-fallback');
        if (fallback) {
          fallback.classList.remove('hidden');
          fallback.textContent = displayName.charAt(0).toUpperCase();
        }
      }
    }

    // Show admin link if admin
    if (adminNav) {
      if (isAdmin) {
        adminNav.classList.remove('hidden');
      } else {
        adminNav.classList.add('hidden');
      }
    }
  } else {
    // Show login, hide user menu
    if (loginBtn) loginBtn.classList.remove('hidden');
    if (mobileLoginBtn) mobileLoginBtn.classList.remove('hidden');
    if (userMenu) userMenu.classList.add('hidden');
    if (adminNav) adminNav.classList.add('hidden');
  }
}

/**
 * Log out the current user
 */
export async function logoutUser() {
  try {
    await signOut(auth);
    window.location.href = 'index.html';
  } catch (err) {
    console.error('Logout error:', err);
    throw err;
  }
}

/**
 * Require auth for a page. Redirects to login if not authenticated.
 * @param {string} redirectUrl - where to go after login
 */
export function requireAuth(redirectUrl = window.location.href) {
  if (!currentUser) {
    const encoded = encodeURIComponent(redirectUrl);
    window.location.href = `login.html?redirect=${encoded}`;
    return false;
  }
  return true;
}

/**
 * Require admin access. Redirects if not admin.
 */
export function requireAdmin() {
  if (!currentUser) {
    window.location.href = 'login.html?redirect=admin.html';
    return false;
  }
  if (!isAdmin) {
    window.location.href = 'index.html';
    return false;
  }
  return true;
}

/**
 * Toggle user dropdown menu
 */
window.toggleUserMenu = function () {
  const dropdown = document.getElementById('user-dropdown');
  if (dropdown) dropdown.classList.toggle('open');
};

/**
 * Close user dropdown when clicking outside
 */
document.addEventListener('click', (e) => {
  const menu = document.getElementById('user-menu');
  const dropdown = document.getElementById('user-dropdown');
  if (menu && dropdown && !menu.contains(e.target)) {
    dropdown.classList.remove('open');
  }
});
