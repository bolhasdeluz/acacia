import { useGlobalConfig, useGrandLodges } from '@/lib/hooks'
import { LodgeGenderBadge } from '@/components/Badge'
import { formatDate } from '@/lib/date'

const FALLBACK_TEXT = `A maçonaria reúne homens e mulheres de boa vontade em torno de valores de
fraternidade, verdade e aperfeiçoamento moral e intelectual. Esta plataforma nasceu
para dar às Grandes Lojas — e às lojas que as compõem — um espaço comum de trabalho:
gestão de membros, acompanhamento de trabalhos, fórum, agenda e, sobretudo, a
oportunidade de se conhecerem e se apoiarem mutuamente, dentro e fora dos templos.`

export function AboutPage() {
  const { config } = useGlobalConfig()
  const { data: grandLodges } = useGrandLodges()

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="mb-6 font-serif text-3xl text-lodge-950">Sobre Nós</h1>
      <p className="leading-relaxed whitespace-pre-line text-lodge-800">{config?.sobreTexto || FALLBACK_TEXT}</p>

      {grandLodges.length > 0 && (
        <div className="mt-10">
          <h2 className="mb-4 font-serif text-xl text-lodge-950">Grandes Lojas hospedadas nesta plataforma</h2>
          <ul className="space-y-3">
            {grandLodges.map((gl) => (
              <li key={gl.id} className="flex items-center justify-between rounded-lg border border-lodge-100 bg-white p-4">
                <div>
                  <p className="font-medium text-lodge-950">
                    {gl.nome} {gl.sigla && <span className="text-sm text-lodge-700">({gl.sigla})</span>}
                  </p>
                  <p className="text-sm text-lodge-700">
                    {gl.sede} · fundada em {formatDate(gl.fundacao)}
                  </p>
                </div>
                <LodgeGenderBadge tipo={gl.tipo} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
