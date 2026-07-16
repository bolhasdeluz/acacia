import { useState, type FormEvent } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useCharityActions, useLodges } from '@/lib/hooks'
import { createCharityAction, deleteCharityAction } from '@/lib/actions'
import type { CharityAction, CharityActionType } from '@/types'
import { CHARITY_ACTION_TYPE_LABELS, isLodgeAdminRole } from '@/types'
import { formatDate } from '@/lib/date'

const TYPE_STYLES: Record<CharityActionType, string> = {
  doacao: 'bg-green-100 text-green-700',
  parceria: 'bg-lodge-100 text-lodge-700',
  campanha: 'bg-gold-100 text-gold-600',
}

export function CharityPage() {
  const { profile } = useAuth()
  const { data: actions } = useCharityActions()
  const { data: lodges } = useLodges()
  const [showForm, setShowForm] = useState(false)

  const lodgeNames = Object.fromEntries(lodges.map((l) => [l.id, l.nome]))
  const totalDoacoes = actions
    .filter((a) => a.tipo === 'doacao' && a.valor)
    .reduce((sum, a) => sum + (a.valor ?? 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl text-lodge-950">Obras de Caridade</h1>
          <p className="text-sm text-lodge-700">Doações, parcerias e campanhas que as lojas realizam — ONGs e centros que apoiamos.</p>
        </div>
        {profile && (
          <button onClick={() => setShowForm((v) => !v)} className="rounded border border-gold-600 px-3 py-1.5 text-sm text-gold-600 hover:bg-gold-500 hover:text-lodge-950">
            {showForm ? 'Fechar' : '+ Registrar ação'}
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Ações registradas" value={String(actions.length)} />
        <Stat label="Organizações apoiadas" value={String(new Set(actions.map((a) => a.organizacao)).size)} />
        <Stat label="Total em doações" value={totalDoacoes.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} />
      </div>

      {showForm && profile && <NewActionForm profile={profile} onDone={() => setShowForm(false)} />}

      {actions.length === 0 ? (
        <p className="py-6 text-center text-sm text-lodge-700/70">Nenhuma ação de caridade registrada ainda.</p>
      ) : (
        <ul className="space-y-3">
          {actions.map((action) => (
            <ActionRow
              key={action.id}
              action={action}
              lodgeName={action.lodgeId ? lodgeNames[action.lodgeId] : undefined}
              canDelete={
                !!profile &&
                (profile.role === 'admin' || profile.uid === action.responsavelId || (isLodgeAdminRole(profile.role) && profile.lodgeId === action.lodgeId))
              }
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-lodge-100 bg-white p-4 text-center">
      <p className="font-serif text-2xl text-lodge-950">{value}</p>
      <p className="text-xs tracking-wide text-lodge-700 uppercase">{label}</p>
    </div>
  )
}

function ActionRow({ action, lodgeName, canDelete }: { action: CharityAction; lodgeName?: string; canDelete: boolean }) {
  return (
    <li className="rounded-lg border border-lodge-100 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${TYPE_STYLES[action.tipo]}`}>
              {CHARITY_ACTION_TYPE_LABELS[action.tipo]}
            </span>
            <p className="font-medium text-lodge-950">{action.titulo}</p>
          </div>
          <p className="text-sm text-lodge-700">{action.organizacao}</p>
          {action.descricao && <p className="mt-1 text-sm text-lodge-700/80">{action.descricao}</p>}
          <p className="mt-1 text-xs text-lodge-700/60">
            {formatDate(action.data)} · registrado por {action.responsavelNome}
            {lodgeName && <> · {lodgeName}</>}
          </p>
        </div>
        <div className="shrink-0 text-right">
          {action.valor != null && (
            <p className="font-serif text-lg text-lodge-950">{action.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
          )}
          {canDelete && (
            <button onClick={() => deleteCharityAction(action.id)} className="mt-1 text-xs text-red-600 hover:underline">
              Remover
            </button>
          )}
        </div>
      </div>
    </li>
  )
}

function NewActionForm({ profile, onDone }: { profile: { uid: string; nome: string; lodgeId: string | null }; onDone: () => void }) {
  const [titulo, setTitulo] = useState('')
  const [organizacao, setOrganizacao] = useState('')
  const [tipo, setTipo] = useState<CharityActionType>('doacao')
  const [descricao, setDescricao] = useState('')
  const [valor, setValor] = useState('')
  const [data, setData] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!titulo.trim() || !organizacao.trim() || !data) return
    setSaving(true)
    try {
      await createCharityAction({
        titulo: titulo.trim(),
        organizacao: organizacao.trim(),
        tipo,
        descricao: descricao.trim(),
        valor: valor ? Number(valor) : null,
        data: new Date(data),
        lodgeId: profile.lodgeId,
        responsavelId: profile.uid,
        responsavelNome: profile.nome,
      })
      onDone()
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-lodge-100 bg-white p-4">
      <h3 className="font-serif text-lg text-lodge-950">Registrar ação de caridade</h3>
      <div className="flex flex-wrap gap-3">
        <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Título" required className="flex-1 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <select value={tipo} onChange={(e) => setTipo(e.target.value as CharityActionType)} className="rounded border border-lodge-100 px-3 py-2 text-sm">
          {Object.entries(CHARITY_ACTION_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-wrap gap-3">
        <input value={organizacao} onChange={(e) => setOrganizacao(e.target.value)} placeholder="ONG / centro apoiado" required className="flex-1 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <input type="number" min="0" step="0.01" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="Valor (R$, opcional)" className="w-40 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <input type="date" value={data} onChange={(e) => setData(e.target.value)} required className="rounded border border-lodge-100 px-3 py-2 text-sm" />
      </div>
      <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Descrição (opcional)" rows={2} className="w-full rounded border border-lodge-100 px-3 py-2 text-sm" />
      <button type="submit" disabled={saving} className="rounded bg-lodge-900 px-4 py-2 text-sm text-gold-400 disabled:opacity-50">
        Registrar
      </button>
    </form>
  )
}
