import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useGrandLodges, useLodges, useMembers } from '@/lib/hooks'
import { createLodge, updateLodge } from '@/lib/actions'
import type { Lodge, LodgeGender } from '@/types'
import { LODGE_GENDER_LABELS } from '@/types'
import { LodgeGenderBadge } from '@/components/Badge'
import { formatDate } from '@/lib/date'

export function AdminLodgesPage() {
  const { data: lodges } = useLodges()
  const { data: grandLodges } = useGrandLodges()

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-serif text-2xl text-lodge-950">Gerenciar lojas</h1>
        <Link to="/admin/grand-lodges" className="text-sm text-gold-600 underline">
          Gerenciar Grandes Lojas →
        </Link>
      </div>
      {grandLodges.length === 0 ? (
        <p className="rounded-lg border border-gold-500/40 bg-gold-100/40 p-4 text-sm text-lodge-800">
          Cadastre pelo menos uma Grande Loja antes de criar lojas.{' '}
          <Link to="/admin/grand-lodges" className="underline">
            Ir para Grandes Lojas
          </Link>
        </p>
      ) : (
        <NewLodgeForm grandLodges={grandLodges.map((gl) => ({ id: gl.id, nome: gl.nome }))} />
      )}
      <div className="space-y-4">
        {lodges.map((lodge) => (
          <LodgeAdminCard
            key={lodge.id}
            lodge={lodge}
            grandLodges={grandLodges.map((gl) => ({ id: gl.id, nome: gl.nome }))}
          />
        ))}
      </div>
    </div>
  )
}

function NewLodgeForm({ grandLodges }: { grandLodges: { id: string; nome: string }[] }) {
  const [nome, setNome] = useState('')
  const [numero, setNumero] = useState('')
  const [oriente, setOriente] = useState('')
  const [tipo, setTipo] = useState<LodgeGender>('masculina')
  const [grandLodgeId, setGrandLodgeId] = useState(grandLodges[0]?.id ?? '')
  const [fundacao, setFundacao] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!nome.trim() || !grandLodgeId) return
    setSaving(true)
    try {
      await createLodge({
        nome: nome.trim(),
        numero: numero.trim(),
        oriente: oriente.trim(),
        tipo,
        grandLodgeId,
        fundacao: fundacao ? new Date(fundacao) : null,
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
      })
      setNome('')
      setNumero('')
      setOriente('')
      setFundacao('')
      setLatitude('')
      setLongitude('')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-lodge-100 bg-white p-4">
      <h2 className="font-serif text-lg text-lodge-950">Nova loja</h2>
      <div className="flex flex-wrap gap-3">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome da loja" required className="flex-1 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <input value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="Número" className="w-24 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <select value={tipo} onChange={(e) => setTipo(e.target.value as LodgeGender)} className="rounded border border-lodge-100 px-3 py-2 text-sm">
          {Object.entries(LODGE_GENDER_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select value={grandLodgeId} onChange={(e) => setGrandLodgeId(e.target.value)} className="rounded border border-lodge-100 px-3 py-2 text-sm">
          {grandLodges.map((gl) => (
            <option key={gl.id} value={gl.id}>
              {gl.nome}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-wrap gap-3">
        <input value={oriente} onChange={(e) => setOriente(e.target.value)} placeholder="Oriente (cidade/UF)" className="w-48 rounded border border-lodge-100 px-3 py-2 text-sm" />
        <input type="date" value={fundacao} onChange={(e) => setFundacao(e.target.value)} className="rounded border border-lodge-100 px-3 py-2 text-sm" />
        <input
          value={latitude}
          onChange={(e) => setLatitude(e.target.value)}
          placeholder="Latitude (para o mapa)"
          className="w-40 rounded border border-lodge-100 px-3 py-2 text-sm"
        />
        <input
          value={longitude}
          onChange={(e) => setLongitude(e.target.value)}
          placeholder="Longitude (para o mapa)"
          className="w-40 rounded border border-lodge-100 px-3 py-2 text-sm"
        />
      </div>
      <button type="submit" disabled={saving} className="rounded bg-lodge-900 px-4 py-2 text-sm text-gold-400 disabled:opacity-50">
        Criar loja
      </button>
    </form>
  )
}

function LodgeAdminCard({ lodge, grandLodges }: { lodge: Lodge; grandLodges: { id: string; nome: string }[] }) {
  const { data: members } = useMembers(lodge.id)
  const [venerableId, setVenerableId] = useState(lodge.venerableId ?? '')
  const [secretaryId, setSecretaryId] = useState(lodge.secretaryId ?? '')
  const [grandLodgeId, setGrandLodgeId] = useState(lodge.grandLodgeId)
  const [latitude, setLatitude] = useState(lodge.latitude != null ? String(lodge.latitude) : '')
  const [longitude, setLongitude] = useState(lodge.longitude != null ? String(lodge.longitude) : '')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await updateLodge(lodge.id, {
        venerableId: venerableId || null,
        secretaryId: secretaryId || null,
        grandLodgeId,
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
      })
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus() {
    await updateLodge(lodge.id, { status: lodge.status === 'ativa' ? 'inativa' : 'ativa' })
  }

  return (
    <div className="rounded-lg border border-lodge-100 bg-white p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-serif text-lg text-lodge-950">
            {lodge.nome} <span className="text-sm text-lodge-700">nº {lodge.numero}</span>
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-lodge-700/70">
            <LodgeGenderBadge tipo={lodge.tipo} />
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
          <label className="mb-1 block text-xs text-lodge-700">Grande Loja</label>
          <select value={grandLodgeId} onChange={(e) => setGrandLodgeId(e.target.value)} className="rounded border border-lodge-100 px-2 py-1.5 text-sm">
            {grandLodges.map((gl) => (
              <option key={gl.id} value={gl.id}>
                {gl.nome}
              </option>
            ))}
          </select>
        </div>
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
        <div>
          <label className="mb-1 block text-xs text-lodge-700">Latitude</label>
          <input value={latitude} onChange={(e) => setLatitude(e.target.value)} className="w-28 rounded border border-lodge-100 px-2 py-1.5 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs text-lodge-700">Longitude</label>
          <input value={longitude} onChange={(e) => setLongitude(e.target.value)} className="w-28 rounded border border-lodge-100 px-2 py-1.5 text-sm" />
        </div>
        <button onClick={handleSave} disabled={saving} className="rounded bg-lodge-900 px-4 py-1.5 text-sm text-gold-400 disabled:opacity-50">
          Salvar
        </button>
      </div>
    </div>
  )
}
