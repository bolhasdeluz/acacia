import { Link } from 'react-router-dom'
import { useLodges, useMembers } from '@/lib/hooks'
import type { Lodge } from '@/types'

export function LodgesListPage() {
  const { data: lodges, loading } = useLodges()

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl text-lodge-950">Lojas da Grande Loja</h1>
      {loading ? (
        <p className="text-lodge-700">Carregando…</p>
      ) : lodges.length === 0 ? (
        <p className="text-lodge-700">Nenhuma loja cadastrada ainda.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {lodges.map((lodge) => (
            <LodgeCard key={lodge.id} lodge={lodge} />
          ))}
        </div>
      )}
    </div>
  )
}

function LodgeCard({ lodge }: { lodge: Lodge }) {
  const { data: members } = useMembers(lodge.id)
  return (
    <Link
      to={`/lodges/${lodge.id}`}
      className="block rounded-lg border border-lodge-100 bg-white p-5 transition hover:border-gold-500 hover:shadow-md"
    >
      <p className="text-xs tracking-wide text-gold-600 uppercase">Loja nº {lodge.numero}</p>
      <h2 className="mt-1 font-serif text-lg text-lodge-950">{lodge.nome}</h2>
      <p className="mt-1 text-sm text-lodge-700">{lodge.oriente}</p>
      <p className="mt-3 text-xs text-lodge-700/70">{members.length} membro(s)</p>
    </Link>
  )
}
