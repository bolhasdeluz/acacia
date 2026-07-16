import { initializeApp, type FirebaseApp } from 'firebase/app'
import { GoogleAuthProvider, getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

/** Falso quando as variáveis VITE_FIREBASE_* não foram configuradas ainda. */
export const hasFirebaseConfig = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId)

// Sem config, evitamos inicializar o SDK (initializeApp/getAuth lançam erro
// sem uma apiKey válida). Nesse caso o app roda inteiramente no modo
// demonstração (ver src/lib/demoStore.ts), sem tocar no Firebase.
export const app: FirebaseApp | null = hasFirebaseConfig ? initializeApp(firebaseConfig) : null
export const auth: Auth | null = app ? getAuth(app) : null
export const db: Firestore | null = app ? getFirestore(app) : null
export const googleProvider = new GoogleAuthProvider()
