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
    <div className={`flex flex-col items-center justify-center text-center ${compact ? 'gap-3 px-4 py-8' : 'gap-4 px-6 py-14'}`}>
      <div className="relative">
        <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl" aria-hidden />
        <div className={`relative grid place-items-center rounded-2xl border border-white/[0.08] bg-gradient-to-br from-primary/15 to-secondary/10 text-primary ${compact ? 'size-11' : 'size-14'}`}>
          <Icon className={compact ? 'size-5' : 'size-6'} strokeWidth={1.75} />
        </div>
      </div>
      <div className="max-w-sm space-y-1.5">
        <h3 className={`font-display font-semibold text-ink ${compact ? 'text-sm' : 'text-base'}`}>{title}</h3>
        <p className="text-sm leading-relaxed text-muted">{description}</p>
      </div>
      {action}
    </div>
  )
}
