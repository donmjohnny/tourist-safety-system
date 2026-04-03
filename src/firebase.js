import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDARjmZ1o62ws0Qf7S0u84ord3RwAinyKw",
  authDomain: "ecotrek-51819.firebaseapp.com",
  projectId: "ecotrek-51819",
  storageBucket: "ecotrek-51819.firebasestorage.app",
  messagingSenderId: "865179938079",
  appId: "1:865179938079:web:ce06fced2aa5dd0cc5542a",
  measurementId: "G-64EEX89RLJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Auth and Database so your App.jsx can use them
export const auth = getAuth(app);
export const db = getFirestore(app);