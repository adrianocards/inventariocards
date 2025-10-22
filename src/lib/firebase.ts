'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCrO8_SvxA5TmzVk55AYvahfrAz-Lt0HAI",
  authDomain: "inventariocards.firebaseapp.com",
  projectId: "inventariocards",
  storageBucket: "inventariocards.appspot.com",
  messagingSenderId: "304549528265",
  appId: "1:304549528265:web:a2ab89fda5185cbd7bc318",
  measurementId: "G-1S1M7SVF9H"
};

function initializeFirebase() {
    if (typeof window !== "undefined") {
        if (getApps().length === 0) {
            return initializeApp(firebaseConfig);
        } else {
            return getApp();
        }
    }
    return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}

const app: FirebaseApp = initializeFirebase();
const auth: Auth = getAuth(app);
const db = getFirestore(app);
const storage: ReturnType<typeof getStorage> = getStorage(app);

export { app, auth, db, storage };
