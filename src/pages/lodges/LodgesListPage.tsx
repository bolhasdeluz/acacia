import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useGrandLodges, useLodges, useMembers } from '@/lib/hooks'
import type { Lodge, LodgeGender } from '@/types'
import { LODGE_GENDER_LABELS } from '@/types'
import { LodgeGenderBadge } from '@/components/Badge'

export function LodgesListPage() {
  const { data: lodges, loading } = useLodges()
  const { data: grandLodges } = useGrandLodges()
  const [tipoFiltro, setTipoFiltro] = useState<LodgeGender | 'todas'>('todas')

  const grandLodgeNames = Object.fromEntries(grandLodges.map((gl) => [gl.id, gl.nome]))
  const filtered = tipoFiltro === 'todas' ? lodges : lodges.filter((l) => l.tipo === tipoFiltro)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl text-lodge-950">Lojas</h1>
        <div className="flex items-center gap-3">
          <select
            value={tipoFiltro}
            onChange={(e) => setTipoFiltro(e.target.value as LodgeGender | 'todas')}
            className="rounded border border-lodge-100 px-3 py-1.5 text-sm"
          >
            <option value="todas">Todos os tipos</option>
            {Object.entries(LODGE_GENDER_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <Link to="/map" className="text-sm text-gold-600 underline">
            Ver no mapa →
          </Link>
        </div>
      </div>

      {loading ? (
        <p className="text-lodge-700">Carregando…</p>
      ) : filtered.length === 0 ? (
        <p className="text-lodge-700">Nenhuma loja encontrada.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((lodge) => (
            <LodgeCard key={lodge.id} lodge={lodge} grandLodgeName={grandLodgeNames[lodge.grandLodgeId]} />
          ))}
        </div>
      )}
    </div>
  )
}

function LodgeCard({ lodge, grandLodgeName }: { lodge: Lodge; grandLodgeName?: string }) {
  const { data: members } = useMembers(lodge.id)
  return (
    <Link
      to={`/lodges/${lodge.id}`}
      className="block rounded-lg border border-lodge-100 bg-white p-5 transition hover:border-gold-500 hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <p className="text-xs tracking-wide text-gold-600 uppercase">Loja nº {lodge.numero}</p>
        <LodgeGenderBadge tipo={lodge.tipo} />
      </div>
      <h2 className="mt-1 font-serif text-lg text-lodge-950">{lodge.nome}</h2>
      <p className="mt-1 text-sm text-lodge-700">{lodge.oriente}</p>
      {grandLodgeName && <p className="mt-1 text-xs text-lodge-700/60">{grandLodgeName}</p>}
      <p className="mt-3 text-xs text-lodge-700/70">{members.length} membro(s)</p>
    </Link>
  )
}
