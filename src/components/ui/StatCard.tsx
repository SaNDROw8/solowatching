import type { LucideIcon } from 'lucide-react'
import { Card } from './Card'

interface StatCardProps {
  label: string
  value: number
  hint: string
  icon: LucideIcon
}

export function StatCard({ label, value, hint, icon: Icon }: StatCardProps) {
  return (
    <Card className="group relative overflow-hidden p-5 transition duration-200 hover:-translate-y-0.5 hover:border-primary/25">
      <div
        className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-primary/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
        aria-hidden
      />
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-muted">{label}</p>
        <div className="grid size-9 place-items-center rounded-xl bg-white/[0.04] text-primary">
          <Icon className="size-[18px]" strokeWidth={1.9} />
        </div>
      </div>
      <p className="mt-3 font-display text-3xl font-semibold tabular-nums text-ink">{value}</p>
      <p className="mt-1 text-xs text-muted/80">{hint}</p>
    </Card>
  )
}
