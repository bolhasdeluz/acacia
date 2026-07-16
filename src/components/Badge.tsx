import type { LodgeGender, RelativeStatus, WorkStatus } from '@/types'
import { LODGE_GENDER_LABELS, RELATIVE_STATUS_LABELS, WORK_STATUS_LABELS } from '@/types'
import { LODGE_GENDER_COLORS } from '@/lib/lodgeColors'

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

export function LodgeGenderBadge({ tipo }: { tipo: LodgeGender }) {
  const style = LODGE_GENDER_COLORS[tipo]
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${style.bg} ${style.text}`}>
      {LODGE_GENDER_LABELS[tipo]}
    </span>
  )
}

const RELATIVE_STATUS_STYLES: Record<RelativeStatus, string> = {
  ativo: 'bg-green-100 text-green-700',
  inativo: 'bg-gray-100 text-gray-500',
  falecido: 'bg-lodge-100 text-lodge-700',
}

export function RelativeStatusBadge({ status }: { status: RelativeStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${RELATIVE_STATUS_STYLES[status]}`}>
      {RELATIVE_STATUS_LABELS[status]}
    </span>
  )
}
