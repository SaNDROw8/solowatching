import type { LucideIcon } from 'lucide-react'
import { memo } from 'react'
import { AppLink } from './AppLink'

interface StatCardProps {
  label: string
  value: number
  hint: string
  icon: LucideIcon
  /** Share of the library, 0–100, shown as a subtle progress bar */
  percent: number
  /** When set, the stat links to that section */
  href?: string
  onNavigate?: (path: string) => void
}

export const StatCard = memo(function StatCard({ label, value, hint, icon: Icon, percent, href, onNavigate }: StatCardProps) {
  const content = (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm text-muted transition-colors group-hover:text-ink">
          <Icon className="size-4 shrink-0 text-primary/80" strokeWidth={1.9} aria-hidden />
          {label}
        </p>
        <p className="font-display text-2xl font-semibold tabular-nums text-ink">{value}</p>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-line" aria-hidden>
        <div
          className="h-full rounded-full bg-primary/75 transition-colors group-hover:bg-primary"
          style={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-muted">{hint}</p>
    </>
  )

  if (href && onNavigate) {
    return (
      <AppLink to={href} onNavigate={onNavigate} className="group block">
        {content}
      </AppLink>
    )
  }

  return <div className="group block">{content}</div>
})
