// Import the functions you need from the SDKs you need
import { getApps, initializeApp } from "firebase/app";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAEHSWbEijPPt8LGJliZsVusaK9Pp4shbY",
  authDomain: "quotewall-6cca6.firebaseapp.com",
  projectId: "quotewall-6cca6",
  storageBucket: "quotewall-6cca6.firebasestorage.app",
  messagingSenderId: "571678478297",
  appId: "1:571678478297:web:be27229b99a6667de953c8",
  measurementId: "G-65TQ1X9SG2"
};

// Initialize Firebase
const useEmulator = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_QUOTE_WALL_EMULATOR === '1';
const appName = useEmulator ? 'quote-wall-demo' : '[DEFAULT]';
const existingApp = getApps().find(app => app.name === appName);
const app = existingApp ?? initializeApp(useEmulator ? { projectId: 'demo-quote-wall' } : firebaseConfig, appName);
export const db = getFirestore(app);

if (useEmulator && !existingApp) {
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}
