// src/lib/firebase.ts
import { initializeApp } from 'firebase/app';

import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyC4MPciDuDJx1z5kTUY4c6mIUIq4FKvolo",        // ← Replace this
  authDomain: "opportunityos-ced7f.firebaseapp.com",    // ← Replace
  projectId: "opportunityos-ced7f",                     // ← Replace
  storageBucket: "opportunityos-ced7f.firebasestorage.app",     // ← Replace
  messagingSenderId: "699264835667",                    // ← Replace
  appId: "1:699264835667:web:428030c418adc897b866a6"  // ← Replace
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);