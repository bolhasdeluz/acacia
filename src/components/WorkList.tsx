import type { Work, WorkStatus } from '@/types'
import { WorkStatusBadge } from '@/components/Badge'
import { formatDate } from '@/lib/date'
import { updateWorkStatus } from '@/lib/actions'

const NEXT_STATUS: Partial<Record<WorkStatus, WorkStatus>> = {
  agendado: 'entregue',
  entregue: 'apresentado',
}

const NEXT_LABEL: Partial<Record<WorkStatus, string>> = {
  agendado: 'Marcar como entregue',
  entregue: 'Marcar como apresentado',
}

interface WorkListProps {
  works: Work[]
  showAuthor?: boolean
  showLodge?: boolean
  lodgeNames?: Record<string, string>
  canManage?: boolean
  emptyMessage?: string
}

export function WorkList({ works, showAuthor, showLodge, lodgeNames, canManage, emptyMessage }: WorkListProps) {
  if (works.length === 0) {
    return <p className="py-6 text-center text-sm text-lodge-700/70">{emptyMessage ?? 'Nenhum trabalho encontrado.'}</p>
  }

  async function advance(work: Work) {
    const next = NEXT_STATUS[work.status]
    if (!next) return
    const extra =
      next === 'entregue'
        ? { dataEntrega: new Date() }
        : next === 'apresentado'
          ? { dataApresentacao: new Date() }
          : {}
    await updateWorkStatus(work.id, next, extra)
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-lodge-100">
      <table className="w-full text-left text-sm">
        <thead className="bg-lodge-50 text-xs tracking-wide text-lodge-700 uppercase">
          <tr>
            <th className="px-4 py-2">Título</th>
            {showAuthor && <th className="px-4 py-2">Autor</th>}
            {showLodge && <th className="px-4 py-2">Loja</th>}
            <th className="px-4 py-2">Status</th>
            <th className="px-4 py-2">Próxima apresentação</th>
            {canManage && <th className="px-4 py-2" />}
          </tr>
        </thead>
        <tbody className="divide-y divide-lodge-100">
          {works.map((work) => (
            <tr key={work.id}>
              <td className="px-4 py-3">
                <p className="font-medium text-lodge-950">{work.titulo}</p>
                <p className="text-xs text-lodge-700/70">{work.tema}</p>
              </td>
              {showAuthor && <td className="px-4 py-3">{work.authorName}</td>}
              {showLodge && <td className="px-4 py-3">{lodgeNames?.[work.lodgeId] ?? work.lodgeId}</td>}
              <td className="px-4 py-3">
                <WorkStatusBadge status={work.status} />
              </td>
              <td className="px-4 py-3 text-lodge-700">{formatDate(work.dataAgendada)}</td>
              {canManage && (
                <td className="px-4 py-3 text-right">
                  {NEXT_STATUS[work.status] && (
                    <button
                      onClick={() => advance(work)}
                      className="rounded border border-gold-600 px-2 py-1 text-xs text-gold-600 transition hover:bg-gold-500 hover:text-lodge-950"
                    >
                      {NEXT_LABEL[work.status]}
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
