import { useI18n } from '../../i18n'
import { MEDIA_STATUSES, type MediaStatus } from '../../media'

interface StatusBadgeProps {
  status: MediaStatus
  className?: string
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const { m } = useI18n()
  const { badge } = MEDIA_STATUSES[status]
  return (
    <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-medium ${badge} ${className}`}>
      {m.statuses[status]}
    </span>
  )
}
