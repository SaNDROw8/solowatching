import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card } from './Card'

interface SectionCardProps {
  title: string
  icon: LucideIcon
  children: ReactNode
  aside?: ReactNode
  className?: string
}

export function SectionCard({ title, icon: Icon, children, aside, className = '' }: SectionCardProps) {
  return (
    <Card className={`flex flex-col ${className}`}>
      <header className="flex items-center justify-between gap-3 border-b border-white/[0.05] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Icon className="size-4 text-secondary" strokeWidth={2} />
          <h2 className="font-display text-sm font-semibold tracking-wide text-ink">{title}</h2>
        </div>
        {aside}
      </header>
      <div className="flex-1">{children}</div>
    </Card>
  )
}
