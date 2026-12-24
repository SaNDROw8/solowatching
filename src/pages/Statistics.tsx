import { ChartColumn, ChartPie, Hourglass, Trophy } from 'lucide-react'
import { EmptyState } from '../components/ui/EmptyState'
import { SectionCard } from '../components/ui/SectionCard'
import { useI18n } from '../i18n'

interface StatisticsProps {
  /** Number of titles in the library */
  total: number
}

export function Statistics({ total }: StatisticsProps) {
  const { m } = useI18n()
  const panels = [
    { ...m.statistics.panels.activity, icon: ChartColumn, wide: true },
    { ...m.statistics.panels.byType, icon: ChartPie, wide: false },
    { ...m.statistics.panels.time, icon: Hourglass, wide: false },
    { ...m.statistics.panels.milestones, icon: Trophy, wide: true },
  ]

  return (
    <div className="space-y-5">
      <p className="rounded-lg border border-line bg-card px-4 py-3 text-sm text-muted">
        {m.statistics.summary(total === 0)}
      </p>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {panels.map(({ title, icon, text, wide }) => (
          <SectionCard key={title} title={title} icon={icon} className={wide ? 'lg:col-span-2' : ''}>
            <EmptyState compact icon={icon} title={m.statistics.noData} description={text} />
          </SectionCard>
        ))}
      </div>
    </div>
  )
}
