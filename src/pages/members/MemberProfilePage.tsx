import { useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useLodge, useMember, useWorks } from '@/lib/hooks'
import { updateMemberProfile } from '@/lib/actions'
import { DEGREE_LABELS, ROLE_LABELS, isLodgeAdminRole } from '@/types'
import { formatDate } from '@/lib/date'
import { WorkList } from '@/components/WorkList'
import { CreateWorkForm } from '@/components/CreateWorkForm'
import { FamilyTreePanel } from '@/components/FamilyTreePanel'

export function MemberProfilePage() {
  const { uid } = useParams<{ uid: string }>()
  const { profile } = useAuth()
  const { member, loading } = useMember(uid)
  const { lodge } = useLodge(member?.lodgeId)
  const { data: works } = useWorks({ authorId: uid })

  if (loading) return <p className="text-lodge-700">Carregando…</p>
  if (!member) return <p className="text-lodge-700">Membro não encontrado.</p>

  const isSelf = profile?.uid === member.uid
  const canManageFamily =
    isSelf ||
    profile?.role === 'admin' ||
    (isLodgeAdminRole(profile?.role ?? 'member') && profile?.lodgeId === member.lodgeId)
  const nextWork = works.find((w) => w.status === 'agendado' || w.status === 'entregue')
  const trabalhosEntregues = works.filter((w) => w.status === 'entregue' || w.status === 'apresentado').length

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        {member.fotoUrl ? (
          <img src={member.fotoUrl} alt="" className="h-16 w-16 rounded-full border-2 border-gold-500" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-lodge-900 text-xl text-gold-400">
            {member.nome.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <h1 className="font-serif text-2xl text-lodge-950">{member.nome}</h1>
          <p className="text-sm text-lodge-700">
            {ROLE_LABELS[member.role]} {lodge && <>· {lodge.nome}</>}
          </p>
        </div>
      </div>

      <div className="gold-divider" />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Stat label="Data de entrada" value={formatDate(member.dataEntrada)} />
        <Stat label="Data de nivelamento" value={formatDate(member.dataNivelamento)} />
        <Stat label="Grau atual" value={member.grauAtual ? DEGREE_LABELS[member.grauAtual] : '—'} />
        <Stat label="Trabalhos entregues" value={String(trabalhosEntregues)} />
        <Stat label="Próxima apresentação" value={nextWork ? formatDate(nextWork.dataAgendada) : '—'} />
      </div>

      {isSelf && <EditProfileForm />}

      <div>
        <h2 className="mb-2 font-serif text-lg text-lodge-950">Trabalhos de {isSelf ? 'você' : member.nome}</h2>
        {isSelf && <div className="mb-4">
          <CreateWorkForm />
        </div>}
        <WorkList works={works} emptyMessage="Nenhum trabalho registrado ainda." />
      </div>

      <FamilyTreePanel uid={member.uid} memberName={member.nome} canManage={canManageFamily} />
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-lodge-100 bg-white p-4">
      <p className="text-xs tracking-wide text-lodge-700 uppercase">{label}</p>
      <p className="mt-1 font-serif text-lg text-lodge-950">{value}</p>
    </div>
  )
}

function EditProfileForm() {
  const { profile } = useAuth()
  const [nome, setNome] = useState(profile?.nome ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  if (!profile) return null

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!profile || !nome.trim()) return
    setSaving(true)
    setSaved(false)
    try {
      await updateMemberProfile(profile.uid, { nome: nome.trim() })
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3 rounded-lg border border-lodge-100 bg-white p-4">
      <div>
        <label className="mb-1 block text-xs text-lodge-700">Nome exibido</label>
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className="rounded border border-lodge-100 px-3 py-2 text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={saving}
        className="rounded bg-lodge-900 px-4 py-2 text-sm text-gold-400 disabled:opacity-50"
      >
        Salvar
      </button>
      {saved && <span className="text-xs text-green-600">Salvo!</span>}
      <p className="w-full text-xs text-lodge-700/60">
        Datas de entrada, nivelamento e grau são administradas pela secretaria da loja.
      </p>
    </form>
  )
}
