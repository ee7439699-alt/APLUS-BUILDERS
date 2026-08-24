import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  getFirestore,
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfigData from '../../firebase-applet-config.json';

const firebaseConfig = {
  apiKey: firebaseConfigData.apiKey || 'AIzaSyDummyKeyForFallback',
  authDomain: firebaseConfigData.authDomain || 'gifted-parsec-89v0l.firebaseapp.com',
  projectId: firebaseConfigData.projectId || 'gifted-parsec-89v0l',
  storageBucket: firebaseConfigData.storageBucket || 'gifted-parsec-89v0l.firebasestorage.app',
  messagingSenderId: firebaseConfigData.messagingSenderId || '568596146934',
  appId: firebaseConfigData.appId || '1:568596146934:web:4226e9f7595ddf364bdad7',
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with auto-detect long polling and offline persistence
let firestoreInstance;
try {
  firestoreInstance = initializeFirestore(
    app,
    {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
      experimentalAutoDetectLongPolling: true,
    },
    firebaseConfigData.firestoreDatabaseId || undefined
  );
} catch {
  firestoreInstance = getFirestore(
    app,
    firebaseConfigData.firestoreDatabaseId || undefined
  );
}

export const db = firestoreInstance;
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export default app;

