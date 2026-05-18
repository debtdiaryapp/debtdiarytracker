import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAwnEHEe4Q72fbgEAfC5E8UOMTlSEuwJpA",
  authDomain: "debt-diary.firebaseapp.com",
  projectId: "debt-diary",
  storageBucket: "debt-diary.firebasestorage.app",
  messagingSenderId: "40545786984",
  appId: "1:40545786984:web:d04feb221d1aa4bee8afdd",
};

const app = initializeApp(firebaseConfig);

// 🔐 Auth
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();

// ☁️ Database
export const db = getFirestore(app);
