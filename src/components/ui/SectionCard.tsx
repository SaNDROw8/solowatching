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
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <Icon className="size-4 text-muted" strokeWidth={2} aria-hidden />
          <h2 className="font-display text-sm font-semibold text-ink">{title}</h2>
        </div>
        {aside}
      </header>
      <div className="flex-1">{children}</div>
    </Card>
  )
}
