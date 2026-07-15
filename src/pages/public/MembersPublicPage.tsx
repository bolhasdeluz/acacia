import { useGrandLodges, useLodges } from '@/lib/hooks'
import { LodgeGenderBadge } from '@/components/Badge'

export function MembersPublicPage() {
  const { data: lodges } = useLodges()
  const { data: grandLodges } = useGrandLodges()
  const grandLodgeNames = Object.fromEntries(grandLodges.map((gl) => [gl.id, gl.nome]))

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="mb-2 font-serif text-3xl text-lodge-950">Membros</h1>
      <p className="mb-10 max-w-2xl text-lodge-700">
        Ser membro é fazer parte de uma loja filiada a uma de nossas Grandes Lojas. Se você já é maçom e sua
        loja está listada abaixo, peça à secretaria o convite de acesso à plataforma. Se você tem interesse
        em conhecer a maçonaria, entre em{' '}
        <a href="/contato" className="text-gold-600 underline">
          contato
        </a>
        .
      </p>

      <h2 className="mb-4 font-serif text-xl text-lodge-950">Lojas filiadas</h2>
      {lodges.length === 0 ? (
        <p className="text-lodge-700">Nenhuma loja pública cadastrada ainda.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {lodges.map((lodge) => (
            <div key={lodge.id} className="rounded-lg border border-lodge-100 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs tracking-wide text-gold-600 uppercase">Loja nº {lodge.numero}</p>
                <LodgeGenderBadge tipo={lodge.tipo} />
              </div>
              <p className="mt-1 font-serif text-lg text-lodge-950">{lodge.nome}</p>
              <p className="text-sm text-lodge-700">{lodge.oriente}</p>
              <p className="mt-1 text-xs text-lodge-700/60">{grandLodgeNames[lodge.grandLodgeId]}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
