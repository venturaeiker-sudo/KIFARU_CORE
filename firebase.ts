import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAaFuTmldYYMDWL4XrTo-NGkI6h7L2LS1k",
  authDomain: "kifaru-core.firebaseapp.com",
  projectId: "kifaru-core",
  storageBucket: "kifaru-core.firebasestorage.app",
  messagingSenderId: "722213972160",
  appId: "1:722213972160:web:670ada0bf37addb2046525",
  measurementId: "G-56SZ12Y1X2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
