import { useState, type FormEvent } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useAgendaEvents } from '@/lib/hooks'
import { createAgendaEvent } from '@/lib/actions'
import { formatDate } from '@/lib/date'
import type { AgendaEventType } from '@/types'

const TYPE_LABELS: Record<AgendaEventType, string> = {
  sessao: 'Sessão',
  instrucao: 'Instrução',
  evento: 'Evento',
}

export function AgendaPanel({ lodgeId, canManage }: { lodgeId: string; canManage: boolean }) {
  const { data: events } = useAgendaEvents(lodgeId)

  return (
    <div className="space-y-4">
      {canManage && <NewEventForm lodgeId={lodgeId} />}
      {events.length === 0 ? (
        <p className="py-6 text-center text-sm text-lodge-700/70">Nenhum evento agendado.</p>
      ) : (
        <ul className="divide-y divide-lodge-100 rounded-lg border border-lodge-100 bg-white">
          {events.map((event) => (
            <li key={event.id} className="flex flex-wrap items-start justify-between gap-2 px-4 py-3">
              <div className="min-w-0">
                <p className="font-medium text-lodge-950">{event.titulo}</p>
                {event.descricao && <p className="text-sm text-lodge-700/70">{event.descricao}</p>}
              </div>
              <div className="shrink-0 text-right text-xs">
                <span className="rounded-full bg-lodge-100 px-2 py-0.5 text-lodge-700">{TYPE_LABELS[event.tipo]}</span>
                <p className="mt-1 text-lodge-700">{formatDate(event.data)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function NewEventForm({ lodgeId }: { lodgeId: string }) {
  const { profile } = useAuth()
  const [titulo, setTitulo] = useState('')
  const [descricao, setDescricao] = useState('')
  const [tipo, setTipo] = useState<AgendaEventType>('sessao')
  const [data, setData] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!profile || !titulo.trim() || !data) return
    setSaving(true)
    try {
      await createAgendaEvent({
        lodgeId,
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        tipo,
        data: new Date(data),
        createdBy: profile.uid,
      })
      setTitulo('')
      setDescricao('')
      setData('')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-lodge-100 bg-white p-4">
      <h3 className="font-serif text-lg text-lodge-950">Novo evento</h3>
      <div className="flex flex-wrap gap-3">
        <input
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Título"
          required
          className="flex-1 rounded border border-lodge-100 px-3 py-2 text-sm"
        />
        <select
          value={tipo}
          onChange={(e) => setTipo(e.target.value as AgendaEventType)}
          className="rounded border border-lodge-100 px-3 py-2 text-sm"
        >
          {Object.entries(TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={data}
          onChange={(e) => setData(e.target.value)}
          required
          className="rounded border border-lodge-100 px-3 py-2 text-sm"
        />
      </div>
      <textarea
        value={descricao}
        onChange={(e) => setDescricao(e.target.value)}
        placeholder="Descrição (opcional)"
        rows={2}
        className="w-full rounded border border-lodge-100 px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={saving}
        className="rounded bg-lodge-900 px-4 py-2 text-sm text-gold-400 disabled:opacity-50"
      >
        Adicionar à agenda
      </button>
    </form>
  )
}
