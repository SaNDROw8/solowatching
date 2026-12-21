import { ChartColumn, ChartPie, Hourglass, Trophy } from 'lucide-react'
import { EmptyState } from '../components/ui/EmptyState'
import { SectionCard } from '../components/ui/SectionCard'

const PANELS = [
  { title: 'Watch activity', icon: ChartColumn, text: 'A timeline of what you watch each month will appear here.', wide: true },
  { title: 'By media type', icon: ChartPie, text: 'See how your library splits across movies, TV series, and anime.' },
  { title: 'Time spent', icon: Hourglass, text: 'Total watch time is calculated from the titles you complete.' },
  { title: 'Milestones', icon: Trophy, text: 'Completion streaks and milestones unlock as your library grows.', wide: true },
]

interface StatisticsProps {
  /** Number of titles in the library */
  total: number
}

export function Statistics({ total }: StatisticsProps) {
  return (
    <div className="space-y-6">
      <p className="rounded-xl border border-white/[0.05] bg-white/[0.02] px-4 py-3 text-sm text-muted">
        Statistics are generated from your own library.{' '}
        {total === 0
          ? 'Your library is currently empty, so there is nothing to measure yet.'
          : 'Charts for the titles you track are not available yet.'}
      </p>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {PANELS.map(({ title, icon, text, wide }) => (
          <SectionCard key={title} title={title} icon={icon} className={wide ? 'lg:col-span-2' : ''}>
            <EmptyState compact icon={icon} title="No data yet" description={text} />
          </SectionCard>
        ))}
      </div>
    </div>
  )
}
