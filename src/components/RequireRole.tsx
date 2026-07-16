import type { ReactNode } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import type { Role } from '@/types'

export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { profile } = useAuth()
  if (!profile || !roles.includes(profile.role)) {
    return (
      <div className="p-8 text-center text-lodge-900">
        <h1 className="mb-2 text-xl">Acesso restrito</h1>
        <p className="text-sm text-lodge-700">Você não tem permissão para ver esta página.</p>
      </div>
    )
  }
  return <>{children}</>
}
