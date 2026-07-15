import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useGlobalConfig } from '@/lib/hooks'
import { updateGlobalConfig } from '@/lib/actions'

export function AdminSettingsPage() {
  const { config, loading } = useGlobalConfig()
  const [nomeGrandeLoja, setNomeGrandeLoja] = useState('')
  const [nomeGraoMestre, setNomeGraoMestre] = useState('')
  const [anoFundacao, setAnoFundacao] = useState('')
  const [permitirAutoCadastro, setPermitirAutoCadastro] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!config) return
    setNomeGrandeLoja(config.nomeGrandeLoja ?? '')
    setNomeGraoMestre(config.nomeGraoMestre ?? '')
    setAnoFundacao(config.anoFundacao ?? '')
    setPermitirAutoCadastro(config.permitirAutoCadastro ?? true)
  }, [config])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    try {
      await updateGlobalConfig({ nomeGrandeLoja, nomeGraoMestre, anoFundacao, permitirAutoCadastro })
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="text-lodge-700">Carregando…</p>

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-lodge-950">Configurações da plataforma</h1>
        <p className="text-sm text-lodge-700">
          Centraliza as configurações gerais da Grande Loja. Mais opções serão adicionadas aqui com o tempo.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-lodge-100 bg-white p-6">
        <Field label="Nome da Grande Loja">
          <input value={nomeGrandeLoja} onChange={(e) => setNomeGrandeLoja(e.target.value)} className="w-full rounded border border-lodge-100 px-3 py-2 text-sm" />
        </Field>
        <Field label="Grão-Mestre">
          <input value={nomeGraoMestre} onChange={(e) => setNomeGraoMestre(e.target.value)} className="w-full rounded border border-lodge-100 px-3 py-2 text-sm" />
        </Field>
        <Field label="Ano de fundação">
          <input value={anoFundacao} onChange={(e) => setAnoFundacao(e.target.value)} className="w-full rounded border border-lodge-100 px-3 py-2 text-sm" />
        </Field>
        <label className="flex items-center gap-2 text-sm text-lodge-950">
          <input type="checkbox" checked={permitirAutoCadastro} onChange={(e) => setPermitirAutoCadastro(e.target.checked)} />
          Permitir que novos usuários façam login com Google e aguardem aprovação
        </label>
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
