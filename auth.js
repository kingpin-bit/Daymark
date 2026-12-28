
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import { auth } from "./firebase.js";

// Email registration
export function registerUser(email, password) {
  return createUserWithEmailAndPassword(auth, email, password);
}

// Email login
export function loginUser(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

// Google login
export function googleLogin() {
  const provider = new GoogleAuthProvider();
  return signInWithPopup(auth, provider);
}

// Logout
export function logoutUser() {
  return signOut(auth);
}

// Monitor login state
export function monitorAuth(callback) {
  return onAuthStateChanged(auth, callback);
}
