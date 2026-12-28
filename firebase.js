
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDEJOOwOxQchOgkIt2XBepDSDIv26-IH_I",
  authDomain: "daymark-007.firebaseapp.com",
  projectId: "daymark-007",
  storageBucket: "daymark-007.firebasestorage.app",
  messagingSenderId: "643816605512",
  appId: "1:643816605512:web:f9a4ababe5c07fefef557d"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
