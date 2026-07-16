import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useGrandLodge, useLodge, useMember, useMembers, useWorks } from '@/lib/hooks'
import { isLodgeAdminRole } from '@/types'
import { formatDate } from '@/lib/date'
import { MembersPanel } from '@/components/MembersPanel'
import { ForumPanel } from '@/components/ForumPanel'
import { AgendaPanel } from '@/components/AgendaPanel'
import { WorkList } from '@/components/WorkList'
import { CreateWorkForm } from '@/components/CreateWorkForm'
import { LodgeGenderBadge } from '@/components/Badge'

const TABS = ['Info', 'Membros', 'Fórum', 'Agenda', 'Trabalhos'] as const
type Tab = (typeof TABS)[number]

export function LodgePage() {
  const { lodgeId } = useParams<{ lodgeId: string }>()
  const { profile } = useAuth()
  const { lodge, loading } = useLodge(lodgeId)
  const { data: members } = useMembers(lodgeId)
  const { data: works } = useWorks({ lodgeId })
  const { member: venerable } = useMember(lodge?.venerableId)
  const { member: secretary } = useMember(lodge?.secretaryId)
  const { grandLodge } = useGrandLodge(lodge?.grandLodgeId)
  const [tab, setTab] = useState<Tab>('Info')

  if (loading) return <p className="text-lodge-700">Carregando…</p>
  if (!lodge) return <p className="text-lodge-700">Loja não encontrada.</p>

  const canManage = profile?.role === 'admin' || (isLodgeAdminRole(profile?.role ?? 'member') && profile?.lodgeId === lodge.id)
  const isMemberHere = profile?.lodgeId === lodge.id

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <p className="text-xs tracking-wide text-gold-600 uppercase">Loja nº {lodge.numero}</p>
          <LodgeGenderBadge tipo={lodge.tipo} />
        </div>
        <h1 className="font-serif text-2xl text-lodge-950">{lodge.nome}</h1>
        <p className="text-sm text-lodge-700">
          {lodge.oriente} {grandLodge && <>· {grandLodge.nome}</>}
        </p>
      </div>

      <div className="gold-divider" />

      <nav className="flex gap-1 overflow-x-auto border-b border-lodge-100">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 px-4 py-2 text-sm whitespace-nowrap ${
              tab === t ? 'border-b-2 border-gold-500 font-semibold text-lodge-950' : 'text-lodge-700 hover:text-lodge-950'
            }`}
          >
            {t}
          </button>
        ))}
      </nav>

      {tab === 'Info' && (
        <div className="grid gap-4 md:grid-cols-2">
          <InfoRow label="Grande Loja" value={grandLodge?.nome ?? '—'} />
          <InfoRow label="Fundação" value={formatDate(lodge.fundacao)} />
          <InfoRow label="Oriente" value={lodge.oriente} />
          <InfoRow label="Venerável Mestre" value={venerable?.nome ?? '—'} />
          <InfoRow label="Secretário" value={secretary?.nome ?? '—'} />
          <InfoRow label="Membros" value={String(members.length)} />
          <InfoRow label="Status" value={lodge.status === 'ativa' ? 'Ativa' : 'Inativa'} />
        </div>
      )}

      {tab === 'Membros' && <MembersPanel members={members} canManage={canManage} />}

      {tab === 'Fórum' && (isMemberHere || profile?.role === 'admin' ? (
        <ForumPanel lodgeId={lodge.id} />
      ) : (
        <p className="text-sm text-lodge-700/70">Apenas membros desta loja podem acessar o fórum.</p>
      ))}

      {tab === 'Agenda' && <AgendaPanel lodgeId={lodge.id} canManage={!!canManage} />}

      {tab === 'Trabalhos' && (
        <div className="space-y-4">
          {isMemberHere && <CreateWorkForm />}
          <WorkList works={works} showAuthor canManage={canManage} />
        </div>
      )}
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-lodge-100 bg-white p-4">
      <p className="text-xs tracking-wide text-lodge-700 uppercase">{label}</p>
      <p className="mt-1 text-lodge-950">{value}</p>
    </div>
  )
}
