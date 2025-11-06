import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// YOUR ACTUAL FIREBASE CONFIG VALUES
const firebaseConfig = {
  apiKey: "AIzaSyD3mnqinXB-kzTy6YqYVXQbAIBc03588HY",
  authDomain: "coffee-spark-ai-barista-824ac.firebaseapp.com",
  projectId: "coffee-spark-ai-barista-824ac",
  storageBucket: "coffee-spark-ai-barista-824ac.firebasestorage.app",
  messagingSenderId: "30765093655",
  appId: "1:30765093655:web:696e54876ff391f6e75d52"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;