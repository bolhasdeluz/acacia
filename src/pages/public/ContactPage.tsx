import { useGlobalConfig } from '@/lib/hooks'

export function ContactPage() {
  const { config } = useGlobalConfig()

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="mb-2 font-serif text-3xl text-lodge-950">Contato</h1>
      <p className="mb-10 text-lodge-700">Fale com a administração da plataforma.</p>

      <div className="space-y-4 rounded-lg border border-lodge-100 bg-white p-6">
        <ContactRow label="E-mail" value={config?.emailContato} href={config?.emailContato ? `mailto:${config.emailContato}` : undefined} />
        <ContactRow label="Telefone" value={config?.telefoneContato} />
        <ContactRow label="Endereço" value={config?.enderecoContato} />
        {!config?.emailContato && !config?.telefoneContato && !config?.enderecoContato && (
          <p className="text-sm text-lodge-700/70">
            Os dados de contato ainda não foram configurados pela administração da plataforma.
          </p>
        )}
      </div>
    </div>
  )
}

function ContactRow({ label, value, href }: { label: string; value?: string; href?: string }) {
  if (!value) return null
  return (
    <div>
      <p className="text-xs tracking-wide text-lodge-700 uppercase">{label}</p>
      {href ? (
        <a href={href} className="text-lodge-950 hover:text-gold-600 hover:underline">
          {value}
        </a>
      ) : (
        <p className="text-lodge-950">{value}</p>
      )}
    </div>
  )
}
