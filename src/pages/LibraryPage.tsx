import { SearchX, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { FilterTabs } from '../components/ui/FilterTabs'

const STATUS_FILTERS = ['All', 'Watching', 'Completed', 'Planned', 'Dropped'] as const
type StatusFilter = (typeof STATUS_FILTERS)[number]

interface LibraryPageProps {
  icon: LucideIcon
  /** Plural noun used in copy, e.g. "movies" */
  noun: string
  search: string
}

export function LibraryPage({ icon, noun, search }: LibraryPageProps) {
  const [status, setStatus] = useState<StatusFilter>('All')
  const query = search.trim()

  const filterLabel = status === 'All' ? noun : `${status.toLowerCase()} ${noun}`

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FilterTabs label={`Filter ${noun} by status`} options={STATUS_FILTERS} value={status} onChange={setStatus} />
        <p className="text-sm text-muted">
          <span className="font-semibold tabular-nums text-ink">0</span> {noun}
        </p>
      </div>

      <Card>
        {query ? (
          <EmptyState
            icon={SearchX}
            title={`No results for “${query}”`}
            description={`Your library is currently empty, so there are no ${noun} to search yet.`}
          />
        ) : (
          <EmptyState
            icon={icon}
            title={`No ${filterLabel} yet`}
            description={`Your library is currently empty. Once you start adding ${noun}, they'll be listed here with their progress and status.`}
          />
        )}
      </Card>
    </div>
  )
}
