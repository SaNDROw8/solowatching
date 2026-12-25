import type { LucideIcon } from 'lucide-react'
import { memo } from 'react'
import { AppLink } from './AppLink'

interface StatCardProps {
  label: string
  value: number
  /** Shown as a tooltip on hover */
  hint: string
  icon: LucideIcon
  /** When set, the stat links to that section */
  href?: string
  onNavigate?: (path: string) => void
}

export const StatCard = memo(function StatCard({ label, value, hint, icon: Icon, href, onNavigate }: StatCardProps) {
  const content = (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition-[background-color,scale] duration-200 ease-smooth group-hover:scale-105 group-hover:bg-primary/15 motion-reduce:group-hover:scale-100">
        <Icon className="size-4" strokeWidth={1.9} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block font-display text-2xl font-semibold leading-none tabular-nums text-ink">{value}</span>
        <span className="mt-1.5 block truncate text-xs text-muted transition-colors duration-200 ease-smooth group-hover:text-primary">
          {label}
        </span>
      </span>
    </>
  )

  if (href && onNavigate) {
    return (
      <AppLink
        to={href}
        onNavigate={onNavigate}
        title={hint}
        className="group flex translate-y-0 items-center gap-3 rounded-xl p-3 transition-[background-color,translate] duration-200 ease-smooth hover:-translate-y-0.5 hover:bg-primary/[0.06] motion-reduce:hover:translate-y-0"
      >
        {content}
      </AppLink>
    )
  }

  return (
    <div title={hint} className="group flex items-center gap-3 rounded-xl p-3">
      {content}
    </div>
  )
})
