import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useLodges, useMembers, useWorks } from '@/lib/hooks'
import { isLodgeAdminRole } from '@/types'
import { WorkList } from '@/components/WorkList'

export function DashboardPage() {
  const { profile } = useAuth()
  if (!profile) return null

  if (profile.role === 'admin') return <AdminDashboard />
  if (isLodgeAdminRole(profile.role)) return <LodgeAdminDashboard lodgeId={profile.lodgeId} />
  return <MemberDashboard />
}

function StatCard({ label, value, to }: { label: string; value: number | string; to?: string }) {
  const content = (
    <div className="rounded-lg border border-lodge-100 bg-white p-5 transition hover:border-gold-500">
      <p className="text-xs tracking-wide text-lodge-700 uppercase">{label}</p>
      <p className="mt-1 font-serif text-3xl text-lodge-950">{value}</p>
    </div>
  )
  return to ? <Link to={to}>{content}</Link> : content
}

function AdminDashboard() {
  const { data: lodges } = useLodges()
  const { data: members } = useMembers()
  const { data: works } = useWorks()
  const pendentes = members.filter((m) => m.status === 'pendente').length

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl text-lodge-950">Painel da Grande Loja</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Lojas" value={lodges.length} to="/admin/lodges" />
        <StatCard label="Membros" value={members.length} to="/admin/members" />
        <StatCard label="Cadastros pendentes" value={pendentes} to="/admin/members" />
        <StatCard label="Trabalhos" value={works.length} />
      </div>
      <div>
        <h2 className="mb-2 font-serif text-lg text-lodge-950">Trabalhos recentes de todas as lojas</h2>
        <WorkList
          works={works.slice(0, 15)}
          showAuthor
          showLodge
          lodgeNames={Object.fromEntries(lodges.map((l) => [l.id, l.nome]))}
        />
      </div>
    </div>
  )
}

function LodgeAdminDashboard({ lodgeId }: { lodgeId: string | null }) {
  const { data: members } = useMembers(lodgeId)
  const { data: works } = useWorks({ lodgeId: lodgeId ?? undefined })

  if (!lodgeId) {
    return <p className="text-lodge-700">Você ainda não está vinculado a uma loja.</p>
  }

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl text-lodge-950">Painel da loja</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <StatCard label="Membros" value={members.length} to={`/lodges/${lodgeId}`} />
        <StatCard label="Trabalhos" value={works.length} to={`/lodges/${lodgeId}`} />
        <StatCard label="Pendentes" value={members.filter((m) => m.status === 'pendente').length} />
      </div>
      <div>
        <h2 className="mb-2 font-serif text-lg text-lodge-950">Trabalhos da loja</h2>
        <WorkList works={works} showAuthor canManage />
      </div>
      <Link to={`/lodges/${lodgeId}`} className="inline-block text-sm text-gold-600 underline">
        Ver perfil completo da loja →
      </Link>
    </div>
  )
}

function MemberDashboard() {
  const { profile } = useAuth()
  const { data: works } = useWorks({ authorId: profile?.uid })

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl text-lodge-950">Bem-vindo(a), {profile?.nome}</h1>
      <div>
        <h2 className="mb-2 font-serif text-lg text-lodge-950">Meus trabalhos</h2>
        <WorkList works={works} emptyMessage="Você ainda não agendou nenhum trabalho." />
      </div>
      <div className="flex gap-4 text-sm">
        <Link to={`/members/${profile?.uid}`} className="text-gold-600 underline">
          Ver meu perfil →
        </Link>
        {profile?.lodgeId && (
          <Link to={`/lodges/${profile.lodgeId}`} className="text-gold-600 underline">
            Ver minha loja →
          </Link>
        )}
      </div>
    </div>
  )
}
