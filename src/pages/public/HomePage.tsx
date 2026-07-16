import { Link } from 'react-router-dom'
import { useGlobalConfig, useGrandLodges, useLodges } from '@/lib/hooks'
import { SquareCompassIcon } from '@/components/Layout'
import { LodgeGenderBadge } from '@/components/Badge'

export function HomePage() {
  const { config } = useGlobalConfig()
  const { data: grandLodges } = useGrandLodges()
  const { data: lodges } = useLodges()

  return (
    <div>
      <section className="mosaico-bg bg-lodge-950 px-6 py-24 text-center">
        <div className="mx-auto flex max-w-2xl flex-col items-center">
          <SquareCompassIcon className="h-16 w-16 text-gold-400" />
          <h1 className="mt-4 font-serif text-4xl text-gold-400">{config?.nomePlataforma ?? 'Acácia'}</h1>
          <p className="mt-4 text-lg text-lodge-100/80">
            Um só lugar para Grandes Lojas masculinas, femininas e mistas: suas lojas, seus membros, e o
            trabalho fraterno que os une.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/membros" className="rounded bg-gold-500 px-5 py-2.5 text-sm font-semibold text-lodge-950 hover:bg-gold-400">
              Conheça as lojas
            </Link>
            <Link to="/login" className="rounded border border-gold-500 px-5 py-2.5 text-sm text-gold-400 hover:bg-gold-500 hover:text-lodge-950">
              Entrar
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid gap-4 text-center sm:grid-cols-3">
          <Stat label="Grandes Lojas" value={grandLodges.length} />
          <Stat label="Lojas filiadas" value={lodges.length} />
          <Stat label="Cidades" value={new Set(lodges.map((l) => l.oriente)).size} />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-16">
        <h2 className="mb-6 text-center font-serif text-2xl text-lodge-950">O que você encontra aqui</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Feature title="Lojas e membros" text="Perfil de cada loja com seus membros, graus e datas, fórum e agenda." />
          <Feature title="Contrate um Irmão" text="Uma rede de serviços entre membros: descubra com o que cada um trabalha e se ajudem mutuamente." />
          <Feature title="Obras de caridade" text="Registro coletivo de doações, ONGs e centros que estamos auxiliando." />
        </div>
      </section>

      {grandLodges.length > 0 && (
        <section className="mx-auto max-w-5xl px-6 pb-20">
          <h2 className="mb-6 text-center font-serif text-2xl text-lodge-950">Grandes Lojas nesta plataforma</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {grandLodges.map((gl) => (
              <div key={gl.id} className="rounded-lg border border-lodge-100 bg-white p-5 text-center">
                <div className="mb-2 flex justify-center">
                  <LodgeGenderBadge tipo={gl.tipo} />
                </div>
                <p className="font-serif text-lg text-lodge-950">{gl.nome}</p>
                <p className="text-sm text-lodge-700">{gl.sede}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="font-serif text-4xl text-lodge-950">{value}</p>
      <p className="text-sm tracking-wide text-lodge-700 uppercase">{label}</p>
    </div>
  )
}

function Feature({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-lg border border-lodge-100 bg-white p-6 text-center">
      <h3 className="mb-2 font-serif text-lg text-lodge-950">{title}</h3>
      <p className="text-sm text-lodge-700">{text}</p>
    </div>
  )
}
