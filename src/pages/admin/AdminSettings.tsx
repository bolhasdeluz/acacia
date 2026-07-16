import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useGlobalConfig } from '@/lib/hooks'
import { updateGlobalConfig } from '@/lib/actions'

export function AdminSettingsPage() {
  const { config, loading } = useGlobalConfig()
  const [nomePlataforma, setNomePlataforma] = useState('')
  const [permitirAutoCadastro, setPermitirAutoCadastro] = useState(true)
  const [sobreTexto, setSobreTexto] = useState('')
  const [dedicatoriaTexto, setDedicatoriaTexto] = useState('')
  const [emailContato, setEmailContato] = useState('')
  const [telefoneContato, setTelefoneContato] = useState('')
  const [enderecoContato, setEnderecoContato] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!config) return
    setNomePlataforma(config.nomePlataforma ?? '')
    setPermitirAutoCadastro(config.permitirAutoCadastro ?? true)
    setSobreTexto(config.sobreTexto ?? '')
    setDedicatoriaTexto(config.dedicatoriaTexto ?? '')
    setEmailContato(config.emailContato ?? '')
    setTelefoneContato(config.telefoneContato ?? '')
    setEnderecoContato(config.enderecoContato ?? '')
  }, [config])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    try {
      await updateGlobalConfig({
        nomePlataforma,
        permitirAutoCadastro,
        sobreTexto,
        dedicatoriaTexto,
        emailContato,
        telefoneContato,
        enderecoContato,
      })
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="text-lodge-700">Carregando…</p>

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-lodge-950">Configurações da plataforma</h1>
        <p className="text-sm text-lodge-700">
          Configurações gerais e conteúdo do site público (antes do login), válidos para todas as Grandes
          Lojas hospedadas aqui. Para dados de cada potência (nome, sigla, tipo, sede), acesse{' '}
          <Link to="/admin/grand-lodges" className="underline">
            Grandes Lojas
          </Link>
          .
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-lodge-100 bg-white p-6">
        <Field label="Nome da plataforma">
          <input value={nomePlataforma} onChange={(e) => setNomePlataforma(e.target.value)} className="w-full rounded border border-lodge-100 px-3 py-2 text-sm" />
        </Field>
        <label className="flex items-center gap-2 text-sm text-lodge-950">
          <input type="checkbox" checked={permitirAutoCadastro} onChange={(e) => setPermitirAutoCadastro(e.target.checked)} />
          Permitir que novos usuários façam login com Google e aguardem aprovação
        </label>

        <div className="gold-divider" />
        <p className="text-xs tracking-wide text-lodge-700 uppercase">Site público</p>

        <Field label="Texto da página Sobre Nós">
          <textarea value={sobreTexto} onChange={(e) => setSobreTexto(e.target.value)} rows={4} className="w-full rounded border border-lodge-100 px-3 py-2 text-sm" />
        </Field>
        <Field label="Texto da página Dedicatória">
          <textarea value={dedicatoriaTexto} onChange={(e) => setDedicatoriaTexto(e.target.value)} rows={4} className="w-full rounded border border-lodge-100 px-3 py-2 text-sm" />
        </Field>
        <Field label="E-mail de contato">
          <input value={emailContato} onChange={(e) => setEmailContato(e.target.value)} className="w-full rounded border border-lodge-100 px-3 py-2 text-sm" />
        </Field>
        <Field label="Telefone de contato">
          <input value={telefoneContato} onChange={(e) => setTelefoneContato(e.target.value)} className="w-full rounded border border-lodge-100 px-3 py-2 text-sm" />
        </Field>
        <Field label="Endereço de contato">
          <input value={enderecoContato} onChange={(e) => setEnderecoContato(e.target.value)} className="w-full rounded border border-lodge-100 px-3 py-2 text-sm" />
        </Field>

        <button type="submit" disabled={saving} className="rounded bg-lodge-900 px-4 py-2 text-sm text-gold-400 disabled:opacity-50">
          {saving ? 'Salvando…' : 'Salvar configurações'}
        </button>
        {saved && <span className="ml-3 text-xs text-green-600">Configurações salvas!</span>}
      </form>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-xs tracking-wide text-lodge-700 uppercase">{label}</label>
      {children}
    </div>
  )
}
