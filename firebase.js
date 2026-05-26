import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, doc, updateDoc, arrayUnion } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-storage.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBQ7V6w17s3EUR8n6KR-EZgMmRBQxAFhpM",
  authDomain: "hudkoreels-22c3d.firebaseapp.com",
  projectId: "hudkoreels-22c3d",
  storageBucket: "hudkoreels-22c3d.firebasestorage.app",
  messagingSenderId: "942258546722",
  appId: "1:942258546722:web:c43a44f67164de3be8827b"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
export { 
    collection, addDoc, getDocs, query, orderBy, doc, updateDoc, arrayUnion,
    signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut
};
