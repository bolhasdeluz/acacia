import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { onAuthStateChanged, signInAnonymously, signInWithPopup, signOut as firebaseSignOut, type User } from 'firebase/auth'
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db, googleProvider } from '@/firebase'
import type { AppUser } from '@/types'

/**
 * Senha provisória para login sem Google, enquanto o provedor Google ainda não
 * está configurado no projeto Firebase. Não é um mecanismo de segurança real —
 * quem entra por aqui vira uma conta anônima comum, sujeita às mesmas Regras
 * de Segurança do Firestore de qualquer outro membro. Remova este acesso
 * quando o login com Google estiver pronto.
 */
const DEMO_PASSWORD = 'sistema'

interface AuthContextValue {
  firebaseUser: User | null
  profile: AppUser | null
  loading: boolean
  signInWithGoogle: () => Promise<void>
  signInDemo: (password: string) => Promise<boolean>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user)
      if (!user) {
        setProfile(null)
        setLoading(false)
        return
      }
      await ensureUserDocument(user)
    })
    return unsubscribeAuth
  }, [])

  useEffect(() => {
    if (!firebaseUser) return
    const unsubscribeProfile = onSnapshot(doc(db, 'users', firebaseUser.uid), (snap) => {
      setProfile(snap.exists() ? (snap.data() as AppUser) : null)
      setLoading(false)
    })
    return unsubscribeProfile
  }, [firebaseUser])

  async function ensureUserDocument(user: User) {
    const ref = doc(db, 'users', user.uid)
    const snap = await getDoc(ref)
    if (!snap.exists()) {
      const newProfile: Omit<AppUser, 'createdAt'> & { createdAt: ReturnType<typeof serverTimestamp> } = {
        uid: user.uid,
        nome: user.displayName ?? (user.isAnonymous ? 'Acesso demonstração' : 'Sem nome'),
        email: user.email ?? '',
        fotoUrl: user.photoURL,
        role: 'member',
        lodgeId: null,
        status: 'pendente',
        grauAtual: null,
        dataEntrada: null,
        dataNivelamento: null,
        dataExaltacao: null,
        historicoGraus: [],
        createdAt: serverTimestamp(),
      }
      await setDoc(ref, newProfile)
    }
  }

  async function signInWithGoogle() {
    await signInWithPopup(auth, googleProvider)
  }

  async function signInDemo(password: string) {
    if (password !== DEMO_PASSWORD) return false
    await signInAnonymously(auth)
    return true
  }

  async function signOut() {
    await firebaseSignOut(auth)
  }

  return (
    <AuthContext.Provider value={{ firebaseUser, profile, loading, signInWithGoogle, signInDemo, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}
