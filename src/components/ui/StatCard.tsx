import type { LucideIcon } from 'lucide-react'
import { memo } from 'react'
import { AppLink } from './AppLink'

interface StatCardProps {
  label: string
  value: number
  hint: string
  icon: LucideIcon
  /** When set, the card links to that section */
  href?: string
  onNavigate?: (path: string) => void
}

export const StatCard = memo(function StatCard({ label, value, hint, icon: Icon, href, onNavigate }: StatCardProps) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted">{label}</p>
        <Icon className="size-4 shrink-0 text-muted" strokeWidth={1.9} aria-hidden />
      </div>
      <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-ink">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </>
  )

  if (href && onNavigate) {
    return (
      <AppLink
        to={href}
        onNavigate={onNavigate}
        className="block rounded-xl border border-line bg-card p-4 transition-colors hover:border-primary/40 sm:p-5"
      >
        {content}
      </AppLink>
    )
  }

  return <div className="rounded-xl border border-line bg-card p-4 sm:p-5">{content}</div>
})
