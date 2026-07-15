import type { WorkStatus } from '@/types'
import { WORK_STATUS_LABELS } from '@/types'

const WORK_STATUS_STYLES: Record<WorkStatus, string> = {
  agendado: 'bg-lodge-100 text-lodge-700',
  entregue: 'bg-gold-100 text-gold-600',
  apresentado: 'bg-green-100 text-green-700',
  arquivado: 'bg-gray-100 text-gray-500',
}

export function WorkStatusBadge({ status }: { status: WorkStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${WORK_STATUS_STYLES[status]}`}>
      {WORK_STATUS_LABELS[status]}
    </span>
  )
}
