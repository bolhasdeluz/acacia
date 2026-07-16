import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut, type User } from 'firebase/auth'
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db, googleProvider } from '@/firebase'
import { DEMO_ADMIN_UID } from '@/lib/demoData'
import { demoStore } from '@/lib/demoStore'
import type { AppUser } from '@/types'

/**
 * Senhas do modo demonstração: funcionam inteiramente com dados fictícios em
 * memória, sem tocar no Firebase — útil para ver a plataforma funcionando
 * antes de configurar um projeto Firebase real. Não é um mecanismo de
 * segurança real. Remova este acesso quando o login com Google estiver
 * pronto e o modo demonstração não for mais necessário.
 *
 * "sistema" entra como administrador da Grande Loja; "Membro" entra como
 * Pedro Henrique Lima, um membro comum da loja Estrela do Oriente.
 */
const DEMO_PASSWORD = 'sistema'
const DEMO_MEMBER_PASSWORD = 'Membro'
const DEMO_MEMBER_UID = 'sim-pedro-lima'

interface AuthContextValue {
  firebaseUser: User | null
  profile: AppUser | null
  loading: boolean
  demoMode: boolean
  signInWithGoogle: () => Promise<void>
  signInDemo: (password: string) => Promise<boolean>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const demoMode = useSyncExternalStore(demoStore.subscribe, demoStore.isActive)
  const demoUsers = useSyncExternalStore(demoStore.subscribe, demoStore.getUsers)
  const demoUid = useSyncExternalStore(demoStore.subscribe, demoStore.getCurrentUid)

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!auth) {
      setLoading(false)
      return
    }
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
    if (!firebaseUser || !db) return
    const unsubscribeProfile = onSnapshot(doc(db, 'users', firebaseUser.uid), (snap) => {
      setProfile(snap.exists() ? (snap.data() as AppUser) : null)
      setLoading(false)
    })
    return unsubscribeProfile
  }, [firebaseUser])

  async function ensureUserDocument(user: User) {
    if (!db) return
    const ref = doc(db, 'users', user.uid)
    const snap = await getDoc(ref)
    if (!snap.exists()) {
      const newProfile: Omit<AppUser, 'createdAt'> & { createdAt: ReturnType<typeof serverTimestamp> } = {
        uid: user.uid,
        nome: user.displayName ?? 'Sem nome',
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
    if (!auth) return
    await signInWithPopup(auth, googleProvider)
  }

  async function signInDemo(password: string) {
    if (password === DEMO_PASSWORD) {
      demoStore.activate(DEMO_ADMIN_UID)
      return true
    }
    if (password === DEMO_MEMBER_PASSWORD) {
      demoStore.activate(DEMO_MEMBER_UID)
      return true
    }
    return false
  }

  async function signOut() {
    if (demoMode) {
      demoStore.deactivate()
      return
    }
    if (auth) await firebaseSignOut(auth)
  }

  const effectiveFirebaseUser = demoMode ? ({ uid: demoUid, isAnonymous: true } as User) : firebaseUser
  const effectiveProfile = demoMode ? (demoUsers.find((u) => u.uid === demoUid) ?? null) : profile
  const effectiveLoading = demoMode ? false : loading

  return (
    <AuthContext.Provider
      value={{
        firebaseUser: effectiveFirebaseUser,
        profile: effectiveProfile,
        loading: effectiveLoading,
        demoMode,
        signInWithGoogle,
        signInDemo,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}
