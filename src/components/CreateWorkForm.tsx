import { useState, type FormEvent } from 'react'
import { createWork } from '@/lib/actions'
import { useAuth } from '@/contexts/AuthContext'

export function CreateWorkForm({ onCreated }: { onCreated?: () => void }) {
  const { profile } = useAuth()
  const [titulo, setTitulo] = useState('')
  const [tema, setTema] = useState('')
  const [resumo, setResumo] = useState('')
  const [dataAgendada, setDataAgendada] = useState('')
  const [saving, setSaving] = useState(false)

  if (!profile?.lodgeId) return null

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!profile?.lodgeId || !titulo.trim()) return
    setSaving(true)
    try {
      await createWork({
        authorId: profile.uid,
        authorName: profile.nome,
        lodgeId: profile.lodgeId,
        titulo: titulo.trim(),
        tema: tema.trim(),
        resumo: resumo.trim(),
        dataAgendada: dataAgendada ? new Date(dataAgendada) : null,
      })
      setTitulo('')
      setTema('')
      setResumo('')
      setDataAgendada('')
      onCreated?.()
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-lodge-100 bg-white p-4">
      <h3 className="font-serif text-lg text-lodge-950">Agendar novo trabalho</h3>
      <input
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
        placeholder="Título do trabalho"
        required
        className="w-full rounded border border-lodge-100 px-3 py-2 text-sm"
      />
      <input
        value={tema}
        onChange={(e) => setTema(e.target.value)}
        placeholder="Tema / grau"
        className="w-full rounded border border-lodge-100 px-3 py-2 text-sm"
      />
      <textarea
        value={resumo}
        onChange={(e) => setResumo(e.target.value)}
        placeholder="Resumo (opcional)"
        rows={3}
        className="w-full rounded border border-lodge-100 px-3 py-2 text-sm"
      />
      <div>
        <label className="mb-1 block text-xs text-lodge-700">Data prevista de apresentação</label>
        <input
          type="date"
          value={dataAgendada}
          onChange={(e) => setDataAgendada(e.target.value)}
          className="rounded border border-lodge-100 px-3 py-2 text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={saving}
        className="rounded bg-lodge-900 px-4 py-2 text-sm text-gold-400 transition hover:bg-lodge-800 disabled:opacity-50"
      >
        {saving ? 'Salvando…' : 'Agendar trabalho'}
      </button>
    </form>
  )
}
