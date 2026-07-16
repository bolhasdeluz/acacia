import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMember, useMembers, useRelatives } from '@/lib/hooks'
import { addRelative, deleteRelative } from '@/lib/actions'
import type { FamilyRelative, MasonicDegree, RelativeGeneration, RelativeStatus } from '@/types'
import { DEGREE_LABELS, RELATIVE_STATUS_LABELS } from '@/types'
import { RelativeStatusBadge } from '@/components/Badge'
import { formatDate } from '@/lib/date'

const GENERATION_LABELS: Record<RelativeGeneration, string> = {
  ascendente: 'Ascendentes',
  mesma_geracao: 'Mesma geração',
  descendente: 'Descendentes',
}

export function FamilyTreePanel({ uid, memberName, canManage }: { uid: string; memberName: string; canManage: boolean }) {
  const { data: relatives } = useRelatives(uid)
  const [showForm, setShowForm] = useState(false)

  const ascendentes = relatives.filter((r) => r.geracao === 'ascendente')
  const mesmaGeracao = relatives.filter((r) => r.geracao === 'mesma_geracao')
  const descendentes = relatives.filter((r) => r.geracao === 'descendente')

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-lg text-lodge-950">Árvore genealógica</h2>
        {canManage && (
          <button onClick={() => setShowForm((v) => !v)} className="rounded border border-gold-600 px-3 py-1 text-xs text-gold-600 hover:bg-gold-500 hover:text-lodge-950">
            {showForm ? 'Fechar' : 'Adicionar parente'}
          </button>
        )}
      </div>

      {showForm && <AddRelativeForm uid={uid} onDone={() => setShowForm(false)} />}

      {relatives.length === 0 ? (
        <p className="py-4 text-center text-sm text-lodge-700/70">Nenhum parente maçom cadastrado ainda.</p>
      ) : (
        <div className="space-y-6 rounded-lg border border-lodge-100 bg-white p-6">
          <TreeRow label={GENERATION_LABELS.ascendente} relatives={ascendentes} canManage={canManage} uid={uid} />
          <div className="mx-auto h-4 w-px bg-lodge-100" />
          <div className="flex flex-wrap items-center justify-center gap-3">
            {mesmaGeracao.slice(0, Math.ceil(mesmaGeracao.length / 2)).map((r) => (
              <RelativeCard key={r.id} relative={r} canManage={canManage} uid={uid} />
            ))}
            <div className="rounded-lg border-2 border-gold-500 bg-gold-100/40 px-4 py-3 text-center">
              <p className="text-xs tracking-wide text-gold-600 uppercase">Membro</p>
              <p className="font-serif text-base text-lodge-950">{memberName}</p>
            </div>
            {mesmaGeracao.slice(Math.ceil(mesmaGeracao.length / 2)).map((r) => (
              <RelativeCard key={r.id} relative={r} canManage={canManage} uid={uid} />
            ))}
          </div>
          <div className="mx-auto h-4 w-px bg-lodge-100" />
          <TreeRow label={GENERATION_LABELS.descendente} relatives={descendentes} canManage={canManage} uid={uid} />
        </div>
      )}
    </div>
  )
}

function TreeRow({ label, relatives, canManage, uid }: { label: string; relatives: FamilyRelative[]; canManage: boolean; uid: string }) {
  if (relatives.length === 0) return null
  return (
    <div>
      <p className="mb-2 text-center text-xs tracking-wide text-lodge-700/70 uppercase">{label}</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {relatives.map((r) => (
          <RelativeCard key={r.id} relative={r} canManage={canManage} uid={uid} />
        ))}
      </div>
    </div>
  )
}

function RelativeCard({ relative, canManage, uid }: { relative: FamilyRelative; canManage: boolean; uid: string }) {
  const { member: linked } = useMember(relative.linkedUserId)

  return (
    <div className="min-w-[160px] rounded-lg border border-lodge-100 bg-lodge-50 px-3 py-2 text-center">
      <p className="font-medium text-lodge-950">
        {linked ? <Link to={`/members/${linked.uid}`} className="hover:text-gold-600 hover:underline">{relative.nome}</Link> : relative.nome}
      </p>
      <p className="text-xs text-lodge-700">{relative.parentesco}</p>
      {relative.grauAtual && <p className="text-xs text-lodge-700/70">{DEGREE_LABELS[relative.grauAtual]}</p>}
      {relative.lodgeName && <p className="text-xs text-lodge-700/70">{relative.lodgeName}</p>}
      <div className="mt-1 flex items-center justify-center gap-1">
        <RelativeStatusBadge status={relative.status} />
      </div>
      {relative.status === 'falecido' && relative.dataFalecimento && (
        <p className="mt-1 text-xs text-lodge-700/60">† {formatDate(relative.dataFalecimento)}</p>
      )}
      {canManage && (
        <button onClick={() => deleteRelative(uid, relative.id)} className="mt-1 text-xs text-red-600 hover:underline">
          Remover
        </button>
      )}
    </div>
  )
}

function AddRelativeForm({ uid, onDone }: { uid: string; onDone: () => void }) {
  const { data: allMembers } = useMembers()
  const [nome, setNome] = useState('')
  const [parentesco, setParentesco] = useState('')
  const [geracao, setGeracao] = useState<RelativeGeneration>('ascendente')
  const [linkedUserId, setLinkedUserId] = useState('')
  const [lodgeName, setLodgeName] = useState('')
  const [grauAtual, setGrauAtual] = useState<MasonicDegree | ''>('')
  const [status, setStatus] = useState<RelativeStatus>('ativo')
  const [dataFalecimento, setDataFalecimento] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!nome.trim() || !parentesco.trim()) return
    setSaving(true)
    try {
      await addRelative(uid, {
        nome: nome.trim(),
        parentesco: parentesco.trim(),
        geracao,
        linkedUserId: linkedUserId || null,
        lodgeName: lodgeName.trim() || null,
        grauAtual: grauAtual || null,
        dataEntrada: null,
        status,
        dataFalecimento: status === 'falecido' && dataFalecimento ? new Date(dataFalecimento) : null,
        observacoes: '',
      })
      onDone()
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-lodge-100 bg-white p-4">
      <div className="flex flex-wrap gap-3">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome do parente" required className="flex-1 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <input value={parentesco} onChange={(e) => setParentesco(e.target.value)} placeholder="Parentesco (ex: Pai, Irmã, Avô)" required className="w-56 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <select value={geracao} onChange={(e) => setGeracao(e.target.value as RelativeGeneration)} className="rounded border border-lodge-100 px-3 py-2 text-sm">
          <option value="ascendente">Ascendente</option>
          <option value="mesma_geracao">Mesma geração</option>
          <option value="descendente">Descendente</option>
        </select>
      </div>
      <div className="flex flex-wrap gap-3">
        <select value={linkedUserId} onChange={(e) => setLinkedUserId(e.target.value)} className="rounded border border-lodge-100 px-3 py-2 text-sm">
          <option value="">Não é membro cadastrado</option>
          {allMembers.map((m) => (
            <option key={m.uid} value={m.uid}>
              {m.nome}
            </option>
          ))}
        </select>
        <input value={lodgeName} onChange={(e) => setLodgeName(e.target.value)} placeholder="Loja (se souber)" className="rounded border border-lodge-100 px-3 py-2 text-sm" />
        <select value={grauAtual} onChange={(e) => setGrauAtual(e.target.value as MasonicDegree)} className="rounded border border-lodge-100 px-3 py-2 text-sm">
          <option value="">Grau</option>
          {Object.entries(DEGREE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value as RelativeStatus)} className="rounded border border-lodge-100 px-3 py-2 text-sm">
          {Object.entries(RELATIVE_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {status === 'falecido' && (
          <input type="date" value={dataFalecimento} onChange={(e) => setDataFalecimento(e.target.value)} className="rounded border border-lodge-100 px-3 py-2 text-sm" />
        )}
      </div>
      <button type="submit" disabled={saving} className="rounded bg-lodge-900 px-4 py-2 text-sm text-gold-400 disabled:opacity-50">
        Adicionar à árvore
      </button>
    </form>
  )
}
