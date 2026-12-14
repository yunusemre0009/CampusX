// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDx3nusCtvLM922ObBYFDQwBQBEaQkgzXQ",
  authDomain: "campusx-cfe22.firebaseapp.com",
  projectId: "campusx-cfe22",
  storageBucket: "campusx-cfe22.firebasestorage.app",
  messagingSenderId: "796855172828",
  appId: "1:796855172828:web:48c18e74bbe4be863bbe19"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);