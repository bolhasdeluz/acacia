import { useState, type FormEvent } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useForumPosts, useForumThreads } from '@/lib/hooks'
import { createForumPost, createForumThread } from '@/lib/actions'
import { formatDate } from '@/lib/date'

export function ForumPanel({ lodgeId }: { lodgeId: string }) {
  const [activeThread, setActiveThread] = useState<string | null>(null)
  const { data: threads } = useForumThreads(lodgeId)

  if (activeThread) {
    return <ThreadView lodgeId={lodgeId} threadId={activeThread} onBack={() => setActiveThread(null)} />
  }

  return (
    <div className="space-y-4">
      <NewThreadForm lodgeId={lodgeId} />
      {threads.length === 0 ? (
        <p className="py-6 text-center text-sm text-lodge-700/70">Nenhum tópico ainda. Inicie a conversa.</p>
      ) : (
        <ul className="divide-y divide-lodge-100 rounded-lg border border-lodge-100 bg-white">
          {threads.map((thread) => (
            <li key={thread.id}>
              <button
                onClick={() => setActiveThread(thread.id)}
                className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-3 text-left hover:bg-lodge-50"
              >
                <div className="min-w-0">
                  <p className="font-medium text-lodge-950">{thread.titulo}</p>
                  <p className="text-xs text-lodge-700/70">por {thread.authorName}</p>
                </div>
                <div className="shrink-0 text-right text-xs text-lodge-700/70">
                  <p>{thread.repliesCount} resposta(s)</p>
                  <p>{formatDate(thread.lastReplyAt)}</p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function NewThreadForm({ lodgeId }: { lodgeId: string }) {
  const { profile } = useAuth()
  const [titulo, setTitulo] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!profile || !titulo.trim()) return
    setSaving(true)
    try {
      await createForumThread(lodgeId, titulo.trim(), profile.uid, profile.nome)
      setTitulo('')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
        placeholder="Novo tópico…"
        className="flex-1 rounded border border-lodge-100 px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={saving}
        className="rounded bg-lodge-900 px-4 py-2 text-sm text-gold-400 disabled:opacity-50"
      >
        Criar
      </button>
    </form>
  )
}

function ThreadView({ lodgeId, threadId, onBack }: { lodgeId: string; threadId: string; onBack: () => void }) {
  const { profile } = useAuth()
  const { data: posts } = useForumPosts(lodgeId, threadId)
  const [conteudo, setConteudo] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!profile || !conteudo.trim()) return
    setSaving(true)
    try {
      await createForumPost(lodgeId, threadId, profile.uid, profile.nome, conteudo.trim())
      setConteudo('')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="text-sm text-gold-600 underline">
        ← Voltar aos tópicos
      </button>
      <ul className="space-y-3">
        {posts.map((post) => (
          <li key={post.id} className="rounded-lg border border-lodge-100 bg-white p-4">
            <div className="mb-1 flex items-center justify-between text-xs text-lodge-700/70">
              <span className="font-medium text-lodge-950">{post.authorName}</span>
              <span>{formatDate(post.createdAt)}</span>
            </div>
            <p className="text-sm whitespace-pre-wrap text-lodge-950">{post.conteudo}</p>
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <textarea
          value={conteudo}
          onChange={(e) => setConteudo(e.target.value)}
          placeholder="Escreva sua resposta…"
          rows={2}
          className="flex-1 rounded border border-lodge-100 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={saving}
          className="self-end rounded bg-lodge-900 px-4 py-2 text-sm text-gold-400 disabled:opacity-50"
        >
          Responder
        </button>
      </form>
    </div>
  )
}
