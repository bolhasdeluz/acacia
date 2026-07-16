import { useGlobalConfig } from '@/lib/hooks'
import { SquareCompassIcon } from '@/components/Layout'

const FALLBACK_TEXT = `Aos fundadores, aos que ergueram as primeiras colunas, e a todos os Irmãos e
Irmãs que, com seu trabalho silencioso, mantiveram acesa a luz da fraternidade
através das gerações. Aos que já não estão entre nós, mas cuja obra permanece
em cada loja, em cada trabalho apresentado e em cada mão estendida a quem
precisou. Esta plataforma é dedicada a vocês.`

export function DedicationPage() {
  const { config } = useGlobalConfig()

  return (
    <div className="mosaico-bg bg-lodge-950 px-6 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <SquareCompassIcon className="mx-auto h-12 w-12 text-gold-400" />
        <h1 className="mt-4 font-serif text-3xl text-gold-400">Dedicatória</h1>
        <div className="gold-divider my-6" />
        <p className="leading-relaxed whitespace-pre-line text-lodge-100/85 italic">
          {config?.dedicatoriaTexto || FALLBACK_TEXT}
        </p>
      </div>
    </div>
  )
}
