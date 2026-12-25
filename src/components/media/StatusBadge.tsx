import { useI18n } from '../../i18n'
import { MEDIA_STATUSES, type MediaStatus } from '../../media'

interface StatusBadgeProps {
  status: MediaStatus
  className?: string
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const { m } = useI18n()
  const { dot } = MEDIA_STATUSES[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-muted ${className}`}
    >
      <span className={`size-1.5 shrink-0 rounded-full ${dot}`} aria-hidden />
      {m.statuses[status]}
    </span>
  )
}
