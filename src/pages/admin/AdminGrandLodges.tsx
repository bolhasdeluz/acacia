import { useState, type FormEvent } from 'react'
import { useGrandLodges, useLodges } from '@/lib/hooks'
import { createGrandLodge, updateGrandLodge } from '@/lib/actions'
import type { GrandLodge, LodgeGender } from '@/types'
import { LODGE_GENDER_LABELS } from '@/types'
import { LodgeGenderBadge } from '@/components/Badge'
import { formatDate } from '@/lib/date'

export function AdminGrandLodgesPage() {
  const { data: grandLodges } = useGrandLodges()
  const { data: lodges } = useLodges()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-lodge-950">Grandes Lojas</h1>
        <p className="text-sm text-lodge-700">
          A plataforma pode reunir várias potências — masculinas, femininas e mistas — cada uma com suas próprias lojas.
        </p>
      </div>
      <NewGrandLodgeForm />
      <div className="space-y-4">
        {grandLodges.map((gl) => (
          <GrandLodgeCard key={gl.id} grandLodge={gl} lodgeCount={lodges.filter((l) => l.grandLodgeId === gl.id).length} />
        ))}
      </div>
    </div>
  )
}

function NewGrandLodgeForm() {
  const [nome, setNome] = useState('')
  const [sigla, setSigla] = useState('')
  const [tipo, setTipo] = useState<LodgeGender>('masculina')
  const [sede, setSede] = useState('')
  const [fundacao, setFundacao] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!nome.trim()) return
    setSaving(true)
    try {
      await createGrandLodge({
        nome: nome.trim(),
        sigla: sigla.trim(),
        tipo,
        sede: sede.trim(),
        fundacao: fundacao ? new Date(fundacao) : null,
      })
      setNome('')
      setSigla('')
      setSede('')
      setFundacao('')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-lodge-100 bg-white p-4">
      <h2 className="font-serif text-lg text-lodge-950">Nova Grande Loja</h2>
      <div className="flex flex-wrap gap-3">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome" required className="flex-1 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <input value={sigla} onChange={(e) => setSigla(e.target.value)} placeholder="Sigla" className="w-32 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <select value={tipo} onChange={(e) => setTipo(e.target.value as LodgeGender)} className="rounded border border-lodge-100 px-3 py-2 text-sm">
          {Object.entries(LODGE_GENDER_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <input value={sede} onChange={(e) => setSede(e.target.value)} placeholder="Sede (cidade/UF)" className="w-48 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <input type="date" value={fundacao} onChange={(e) => setFundacao(e.target.value)} className="rounded border border-lodge-100 px-3 py-2 text-sm" />
      </div>
      <button type="submit" disabled={saving} className="rounded bg-lodge-900 px-4 py-2 text-sm text-gold-400 disabled:opacity-50">
        Criar Grande Loja
      </button>
    </form>
  )
}

function GrandLodgeCard({ grandLodge, lodgeCount }: { grandLodge: GrandLodge; lodgeCount: number }) {
  const [nome, setNome] = useState(grandLodge.nome)
  const [sigla, setSigla] = useState(grandLodge.sigla)
  const [sede, setSede] = useState(grandLodge.sede)
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await updateGrandLodge(grandLodge.id, { nome, sigla, sede })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-lg border border-lodge-100 bg-white p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-serif text-lg text-lodge-950">
            {grandLodge.nome} {grandLodge.sigla && <span className="text-sm text-lodge-700">({grandLodge.sigla})</span>}
          </p>
          <p className="text-xs text-lodge-700/70">
            Fundada em {formatDate(grandLodge.fundacao)} · {lodgeCount} loja(s) filiada(s)
          </p>
        </div>
        <LodgeGenderBadge tipo={grandLodge.tipo} />
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs text-lodge-700">Nome</label>
          <input value={nome} onChange={(e) => setNome(e.target.value)} className="rounded border border-lodge-100 px-2 py-1.5 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs text-lodge-700">Sigla</label>
          <input value={sigla} onChange={(e) => setSigla(e.target.value)} className="w-24 rounded border border-lodge-100 px-2 py-1.5 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs text-lodge-700">Sede</label>
          <input value={sede} onChange={(e) => setSede(e.target.value)} className="rounded border border-lodge-100 px-2 py-1.5 text-sm" />
        </div>
        <button onClick={handleSave} disabled={saving} className="rounded bg-lodge-900 px-4 py-1.5 text-sm text-gold-400 disabled:opacity-50">
          Salvar
        </button>
      </div>
    </div>
  )
}
