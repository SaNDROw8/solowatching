import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
  compact?: boolean
}

export function EmptyState({ icon: Icon, title, description, action, compact = false }: EmptyStateProps) {
  return (
    <div className={`animate-rise flex flex-col items-center justify-center text-center ${compact ? 'gap-2.5 px-4 py-8' : 'gap-3 px-6 py-12'}`}>
      <div className={`grid place-items-center rounded-xl border border-line bg-sidebar text-muted ${compact ? 'size-10' : 'size-12'}`}>
        <Icon className="size-5" strokeWidth={1.75} aria-hidden />
      </div>
      <div className="max-w-sm space-y-1">
        <h3 className={`font-display font-semibold text-ink ${compact ? 'text-sm' : 'text-base'}`}>{title}</h3>
        <p className="text-sm leading-relaxed text-muted">{description}</p>
      </div>
      {action}
    </div>
  )
}
