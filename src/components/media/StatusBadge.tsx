import { MEDIA_STATUSES, type MediaStatus } from '../../media'

interface StatusBadgeProps {
  status: MediaStatus
  className?: string
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const { label, badge } = MEDIA_STATUSES[status]
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge} ${className}`}>
      {label}
    </span>
  )
}
