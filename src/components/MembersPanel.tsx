import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import type { AppUser, MasonicDegree, Role } from '@/types'
import { DEGREE_LABELS, ROLE_LABELS } from '@/types'
import { formatDate, toInputDate } from '@/lib/date'
import { updateMemberProfile, updateMemberRole } from '@/lib/actions'

export function MembersPanel({ members, canManage }: { members: AppUser[]; canManage?: boolean }) {
  const [editing, setEditing] = useState<string | null>(null)

  if (members.length === 0) {
    return <p className="py-6 text-center text-sm text-lodge-700/70">Nenhum membro vinculado a esta loja ainda.</p>
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-lodge-100">
      <table className="w-full text-left text-sm">
        <thead className="bg-lodge-50 text-xs tracking-wide text-lodge-700 uppercase">
          <tr>
            <th className="px-4 py-2">Nome</th>
            <th className="px-4 py-2">Cargo</th>
            <th className="px-4 py-2">Grau</th>
            <th className="px-4 py-2">Data de entrada</th>
            <th className="px-4 py-2">Nivelamento</th>
            {canManage && <th className="px-4 py-2" />}
          </tr>
        </thead>
        <tbody className="divide-y divide-lodge-100 bg-white">
          {members.map((member) => (
            <Fragment key={member.uid}>
              <tr>
                <td className="px-4 py-3">
                  <Link to={`/members/${member.uid}`} className="font-medium text-lodge-950 hover:text-gold-600 hover:underline">
                    {member.nome}
                  </Link>
                </td>
                <td className="px-4 py-3 text-lodge-700">{ROLE_LABELS[member.role]}</td>
                <td className="px-4 py-3 text-lodge-700">{member.grauAtual ? DEGREE_LABELS[member.grauAtual] : '—'}</td>
                <td className="px-4 py-3 text-lodge-700">{formatDate(member.dataEntrada)}</td>
                <td className="px-4 py-3 text-lodge-700">{formatDate(member.dataNivelamento)}</td>
                {canManage && (
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setEditing(editing === member.uid ? null : member.uid)}
                      className="rounded border border-gold-600 px-2 py-1 text-xs text-gold-600 hover:bg-gold-500 hover:text-lodge-950"
                    >
                      {editing === member.uid ? 'Fechar' : 'Editar'}
                    </button>
                  </td>
                )}
              </tr>
              {canManage && editing === member.uid && (
                <tr>
                  <td colSpan={6} className="bg-lodge-50 px-4 py-4">
                    <EditMemberForm member={member} />
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function EditMemberForm({ member }: { member: AppUser }) {
  const [role, setRole] = useState<Role>(member.role)
  const [grauAtual, setGrauAtual] = useState<MasonicDegree | ''>(member.grauAtual ?? '')
  const [dataEntrada, setDataEntrada] = useState(toInputDate(member.dataEntrada))
  const [dataNivelamento, setDataNivelamento] = useState(toInputDate(member.dataNivelamento))
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await updateMemberRole(member.uid, role)
      await updateMemberProfile(member.uid, {
        dataEntrada: dataEntrada ? new Date(dataEntrada) : null,
        dataNivelamento: dataNivelamento ? new Date(dataNivelamento) : null,
        grauAtual: grauAtual || null,
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div>
        <label className="mb-1 block text-xs text-lodge-700">Cargo</label>
        <select value={role} onChange={(e) => setRole(e.target.value as Role)} className="rounded border border-lodge-100 px-2 py-1.5 text-sm">
          {Object.entries(ROLE_LABELS)
            .filter(([value]) => value !== 'admin')
            .map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs text-lodge-700">Grau</label>
        <select
          value={grauAtual}
          onChange={(e) => setGrauAtual(e.target.value as MasonicDegree)}
          className="rounded border border-lodge-100 px-2 py-1.5 text-sm"
        >
          <option value="">—</option>
          {Object.entries(DEGREE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs text-lodge-700">Data de entrada</label>
        <input
          type="date"
          value={dataEntrada}
          onChange={(e) => setDataEntrada(e.target.value)}
          className="rounded border border-lodge-100 px-2 py-1.5 text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs text-lodge-700">Data de nivelamento</label>
        <input
          type="date"
          value={dataNivelamento}
          onChange={(e) => setDataNivelamento(e.target.value)}
          className="rounded border border-lodge-100 px-2 py-1.5 text-sm"
        />
      </div>
      <button
        onClick={handleSave}
        disabled={saving}
        className="rounded bg-lodge-900 px-4 py-1.5 text-sm text-gold-400 disabled:opacity-50"
      >
        Salvar
      </button>
    </div>
  )
}
