import { useState } from 'react'
import { useLodges, useMembers } from '@/lib/hooks'
import { assignMemberToLodge, updateMemberRole, updateMemberStatus } from '@/lib/actions'
import type { AppUser, Role, UserStatus } from '@/types'
import { ROLE_LABELS } from '@/types'

export function AdminMembersPage() {
  const { data: members } = useMembers()
  const { data: lodges } = useLodges()
  const pendentes = members.filter((m) => m.status === 'pendente')
  const outros = members.filter((m) => m.status !== 'pendente')

  return (
    <div className="space-y-8">
      <h1 className="font-serif text-2xl text-lodge-950">Gerenciar membros</h1>

      {pendentes.length > 0 && (
        <div>
          <h2 className="mb-2 font-serif text-lg text-lodge-950">Cadastros pendentes ({pendentes.length})</h2>
          <div className="space-y-3">
            {pendentes.map((member) => (
              <MemberAdminRow key={member.uid} member={member} lodges={lodges.map((l) => ({ id: l.id, nome: l.nome }))} />
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-2 font-serif text-lg text-lodge-950">Todos os membros</h2>
        <div className="space-y-3">
          {outros.map((member) => (
            <MemberAdminRow key={member.uid} member={member} lodges={lodges.map((l) => ({ id: l.id, nome: l.nome }))} />
          ))}
        </div>
      </div>
    </div>
  )
}

function MemberAdminRow({ member, lodges }: { member: AppUser; lodges: { id: string; nome: string }[] }) {
  const [lodgeId, setLodgeId] = useState(member.lodgeId ?? '')
  const [role, setRole] = useState<Role>(member.role)
  const [status, setStatus] = useState<UserStatus>(member.status)
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await assignMemberToLodge(member.uid, lodgeId || null)
      await updateMemberRole(member.uid, role)
      await updateMemberStatus(member.uid, status)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg border border-lodge-100 bg-white p-4">
      <div className="mr-auto flex items-center gap-3">
        {member.fotoUrl ? (
          <img src={member.fotoUrl} alt="" className="h-10 w-10 rounded-full" />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-lodge-900 text-sm text-gold-400">
            {member.nome.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <p className="font-medium text-lodge-950">{member.nome}</p>
          <p className="text-xs text-lodge-700/70">{member.email}</p>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs text-lodge-700">Loja</label>
        <select value={lodgeId} onChange={(e) => setLodgeId(e.target.value)} className="rounded border border-lodge-100 px-2 py-1.5 text-sm">
          <option value="">—</option>
          {lodges.map((l) => (
            <option key={l.id} value={l.id}>
              {l.nome}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs text-lodge-700">Cargo</label>
        <select value={role} onChange={(e) => setRole(e.target.value as Role)} className="rounded border border-lodge-100 px-2 py-1.5 text-sm">
          {Object.entries(ROLE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs text-lodge-700">Status</label>
        <select value={status} onChange={(e) => setStatus(e.target.value as UserStatus)} className="rounded border border-lodge-100 px-2 py-1.5 text-sm">
          <option value="pendente">Pendente</option>
          <option value="ativo">Ativo</option>
          <option value="inativo">Inativo</option>
        </select>
      </div>
      <button onClick={handleSave} disabled={saving} className="rounded bg-lodge-900 px-4 py-1.5 text-sm text-gold-400 disabled:opacity-50">
        Salvar
      </button>
    </div>
  )
}
