import { useState, type FormEvent } from 'react'
import { useLodges, useMembers } from '@/lib/hooks'
import { createLodge, updateLodge } from '@/lib/actions'
import type { Lodge } from '@/types'
import { formatDate } from '@/lib/date'

export function AdminLodgesPage() {
  const { data: lodges } = useLodges()

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl text-lodge-950">Gerenciar lojas</h1>
      <NewLodgeForm />
      <div className="space-y-4">
        {lodges.map((lodge) => (
          <LodgeAdminCard key={lodge.id} lodge={lodge} />
        ))}
      </div>
    </div>
  )
}

function NewLodgeForm() {
  const [nome, setNome] = useState('')
  const [numero, setNumero] = useState('')
  const [oriente, setOriente] = useState('')
  const [fundacao, setFundacao] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!nome.trim()) return
    setSaving(true)
    try {
      await createLodge({
        nome: nome.trim(),
        numero: numero.trim(),
        oriente: oriente.trim(),
        fundacao: fundacao ? new Date(fundacao) : null,
      })
      setNome('')
      setNumero('')
      setOriente('')
      setFundacao('')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-lodge-100 bg-white p-4">
      <h2 className="font-serif text-lg text-lodge-950">Nova loja</h2>
      <div className="flex flex-wrap gap-3">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome da loja" required className="flex-1 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <input value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="Número" className="w-28 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <input value={oriente} onChange={(e) => setOriente(e.target.value)} placeholder="Oriente (cidade/UF)" className="w-48 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <input type="date" value={fundacao} onChange={(e) => setFundacao(e.target.value)} className="rounded border border-lodge-100 px-3 py-2 text-sm" />
      </div>
      <button type="submit" disabled={saving} className="rounded bg-lodge-900 px-4 py-2 text-sm text-gold-400 disabled:opacity-50">
        Criar loja
      </button>
    </form>
  )
}

function LodgeAdminCard({ lodge }: { lodge: Lodge }) {
  const { data: members } = useMembers(lodge.id)
  const [venerableId, setVenerableId] = useState(lodge.venerableId ?? '')
  const [secretaryId, setSecretaryId] = useState(lodge.secretaryId ?? '')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await updateLodge(lodge.id, { venerableId: venerableId || null, secretaryId: secretaryId || null })
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus() {
    await updateLodge(lodge.id, { status: lodge.status === 'ativa' ? 'inativa' : 'ativa' })
  }

  return (
    <div className="rounded-lg border border-lodge-100 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="font-serif text-lg text-lodge-950">
            {lodge.nome} <span className="text-sm text-lodge-700">nº {lodge.numero}</span>
          </p>
          <p className="text-xs text-lodge-700/70">
            {lodge.oriente} · fundada em {formatDate(lodge.fundacao)} · {members.length} membro(s)
          </p>
        </div>
        <button
          onClick={toggleStatus}
          className={`rounded-full px-3 py-1 text-xs ${lodge.status === 'ativa' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}
        >
          {lodge.status === 'ativa' ? 'Ativa' : 'Inativa'}
        </button>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs text-lodge-700">Venerável Mestre</label>
          <select value={venerableId} onChange={(e) => setVenerableId(e.target.value)} className="rounded border border-lodge-100 px-2 py-1.5 text-sm">
            <option value="">—</option>
            {members.map((m) => (
              <option key={m.uid} value={m.uid}>
                {m.nome}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-lodge-700">Secretário</label>
          <select value={secretaryId} onChange={(e) => setSecretaryId(e.target.value)} className="rounded border border-lodge-100 px-2 py-1.5 text-sm">
            <option value="">—</option>
            {members.map((m) => (
              <option key={m.uid} value={m.uid}>
                {m.nome}
              </option>
            ))}
          </select>
        </div>
        <button onClick={handleSave} disabled={saving} className="rounded bg-lodge-900 px-4 py-1.5 text-sm text-gold-400 disabled:opacity-50">
          Salvar
        </button>
      </div>
    </div>
  )
}
