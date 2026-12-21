import { Plus, SearchX, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { MediaCard } from '../components/media/MediaCard'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { FilterTabs } from '../components/ui/FilterTabs'
import { MEDIA_STATUS_IDS, MEDIA_STATUSES, type MediaEntry, type MediaStatus, type MediaType } from '../media'

const STATUS_FILTERS = ['All', ...MEDIA_STATUS_IDS.map((id) => MEDIA_STATUSES[id].label)] as const
type StatusFilter = (typeof STATUS_FILTERS)[number]

interface LibraryPageProps {
  icon: LucideIcon
  /** Plural noun used in copy, e.g. "movies" */
  noun: string
  /** Label for the add button, e.g. "Add movie" */
  addLabel: string
  /** Category shown on this page; undefined shows every category */
  type?: MediaType
  entries: MediaEntry[]
  search: string
  onAdd: () => void
  onOpen: (entry: MediaEntry) => void
}

function statusFromLabel(label: StatusFilter): MediaStatus | undefined {
  return MEDIA_STATUS_IDS.find((id) => MEDIA_STATUSES[id].label === label)
}

export function LibraryPage({ icon, noun, addLabel, type, entries, search, onAdd, onOpen }: LibraryPageProps) {
  const [filter, setFilter] = useState<StatusFilter>('All')
  const query = search.trim()
  const status = statusFromLabel(filter)

  const inSection = type ? entries.filter((e) => e.type === type) : entries
  const visible = inSection.filter(
    (e) => (!status || e.status === status) && (!query || e.title.toLowerCase().includes(query.toLowerCase())),
  )

  const filterLabel = status ? `${filter.toLowerCase()} ${noun}` : noun
  const addButton = (
    <Button onClick={onAdd}>
      <Plus className="size-4" /> {addLabel}
    </Button>
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FilterTabs label={`Filter ${noun} by status`} options={STATUS_FILTERS} value={filter} onChange={setFilter} />
        <div className="flex items-center gap-4">
          <p className="text-sm text-muted">
            <span className="font-semibold tabular-nums text-ink">{visible.length}</span> {noun}
          </p>
          {addButton}
        </div>
      </div>

      {visible.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {visible.map((entry) => (
            <MediaCard key={entry.id} entry={entry} onOpen={onOpen} />
          ))}
        </div>
      ) : (
        <Card>
          {query ? (
            <EmptyState
              icon={SearchX}
              title={`No results for “${query}”`}
              description={
                inSection.length === 0
                  ? `You haven't added any ${noun} yet, so there's nothing to search.`
                  : `None of your ${filterLabel} match that title.`
              }
            />
          ) : inSection.length === 0 ? (
            <EmptyState
              icon={icon}
              title={`No ${noun} yet`}
              description={`Add the ${noun} you've watched, are watching, or plan to watch. You enter the details yourself, and everything stays in this browser.`}
              action={addButton}
            />
          ) : (
            <EmptyState
              icon={icon}
              title={`No ${filterLabel}`}
              description={`None of your ${noun} are marked as ${filter.toLowerCase()} right now.`}
            />
          )}
        </Card>
      )}
    </div>
  )
}
