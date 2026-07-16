import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { PendingApproval } from '@/components/PendingApproval'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { firebaseUser, profile, loading } = useAuth()

  if (loading) return <FullscreenSpinner />
  if (!firebaseUser) return <Navigate to="/login" replace />
  if (!profile) return <FullscreenSpinner />
  if (profile.status === 'pendente') return <PendingApproval />
  if (profile.status === 'inativo') return <PendingApproval inativo />

  return <>{children}</>
}

export function FullscreenSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-lodge-950 text-gold-400">
      <p className="font-serif text-lg tracking-wide">Carregando…</p>
    </div>
  )
}
