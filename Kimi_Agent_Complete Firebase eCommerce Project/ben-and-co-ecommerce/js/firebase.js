/* ================================================
   BEN AND CØ — Firebase Configuration & Initialization
   Usage: import { auth, db, storage, ... } from './firebase.js'
   ================================================ */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp,
  increment,
  writeBatch,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

// ── Firebase Project Configuration ──
const firebaseConfig = {
  apiKey: "AIzaSyA8_BABgF7mnmIx2VCMsaDHrHekGFDgMq8",
  authDomain: "ben-and-co-b7484.firebaseapp.com",
  projectId: "ben-and-co-b7484",
  storageBucket: "ben-and-co-b7484.firebasestorage.app",
  messagingSenderId: "856399635734",
  appId: "1:856399635734:web:e0696d90732a1b892e5c37",
  measurementId: "G-MVMZBJXRR1"
};

// ── Initialize ──
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// ── Google Provider ──
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// ── Timestamp helpers ──
const now = () => Timestamp.now();
const fromDate = (date) => Timestamp.fromDate(date);

// ── Export everything ──
export {
  // Core
  app, auth, db, storage,
  // Auth
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  googleProvider,
  // Firestore
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp,
  increment,
  writeBatch,
  serverTimestamp,
  // Storage
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  // Helpers
  now,
  fromDate
};
