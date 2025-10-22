'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getStorage } from "firebase/storage";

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
    // On the server, we need a different approach if necessary, 
    // but for client-side auth, this should suffice.
    // For now, to prevent SSR errors, we check if we are on the server
    // and if so, we check if an app is already initialized.
    return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}

const app: FirebaseApp = initializeFirebase();
const auth: Auth = getAuth(app);
const storage: ReturnType<typeof getStorage> = getStorage(app);

export { app, auth, storage };