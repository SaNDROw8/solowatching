import { Library, Plus, SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'
import { MediaCard } from '../components/media/MediaCard'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { FilterTabs } from '../components/ui/FilterTabs'
import { MEDIA_STATUS_IDS, MEDIA_STATUSES, MEDIA_TYPE_IDS, type MediaEntry, type MediaStatus, type MediaType } from '../media'

const TYPE_LABELS: Record<MediaType, string> = { movie: 'Movies', series: 'TV Series', anime: 'Anime' }
const TYPE_NOUNS: Record<MediaType, string> = { movie: 'movies', series: 'series', anime: 'anime' }

const TYPE_FILTERS = ['All', ...MEDIA_TYPE_IDS.map((id) => TYPE_LABELS[id])] as const
const STATUS_FILTERS = ['All', ...MEDIA_STATUS_IDS.map((id) => MEDIA_STATUSES[id].label)] as const

type TypeFilter = (typeof TYPE_FILTERS)[number]
type StatusFilter = (typeof STATUS_FILTERS)[number]

interface LibraryPageProps {
  entries: MediaEntry[]
  search: string
  onAdd: () => void
  onOpen: (entry: MediaEntry) => void
}

function typeFromLabel(label: TypeFilter): MediaType | undefined {
  return MEDIA_TYPE_IDS.find((id) => TYPE_LABELS[id] === label)
}

function statusFromLabel(label: StatusFilter): MediaStatus | undefined {
  return MEDIA_STATUS_IDS.find((id) => MEDIA_STATUSES[id].label === label)
}

/** "/library#watching" opens the library already filtered to Watching */
function initialStatusFilter(): StatusFilter {
  const status = MEDIA_STATUS_IDS.find((id) => id === window.location.hash.slice(1))
  return status ? MEDIA_STATUSES[status].label : 'All'
}

export function LibraryPage({ entries, search, onAdd, onOpen }: LibraryPageProps) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('All')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(initialStatusFilter)
  const query = search.trim()
  const needle = query.toLowerCase()
  const type = typeFromLabel(typeFilter)
  const status = statusFromLabel(statusFilter)

  const inSection = useMemo(() => (type ? entries.filter((e) => e.type === type) : entries), [entries, type])
  const visible = useMemo(
    () =>
      inSection.filter(
        (e) => (!status || e.status === status) && (!needle || e.title.toLowerCase().includes(needle)),
      ),
    [inSection, status, needle],
  )

  // Drop a filter deep link once the user picks a filter manually
  function clearHash() {
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname)
  }

  const noun = type ? TYPE_NOUNS[type] : 'titles'
  const filterLabel = status ? `${statusFilter.toLowerCase()} ${noun}` : noun
  const addButton = (
    <Button onClick={onAdd}>
      <Plus className="size-4" aria-hidden /> Add title
    </Button>
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterTabs
            label="Filter by category"
            options={TYPE_FILTERS}
            value={typeFilter}
            onChange={(next) => {
              clearHash()
              setTypeFilter(next)
            }}
          />
          <div className="flex items-center gap-4">
            <p className="text-sm text-muted">
              <span className="font-semibold tabular-nums text-ink">{visible.length}</span> {noun}
            </p>
            {addButton}
          </div>
        </div>
        <FilterTabs
          label="Filter by status"
          options={STATUS_FILTERS}
          value={statusFilter}
          onChange={(next) => {
            clearHash()
            setStatusFilter(next)
          }}
        />
      </div>

      {visible.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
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
              icon={Library}
              title={`No ${noun} yet`}
              description={`Add the ${noun} you've watched, are watching, or plan to watch. You enter the details yourself, and everything stays in this browser.`}
              action={addButton}
            />
          ) : (
            <EmptyState
              icon={Library}
              title={`No ${filterLabel}`}
              description={`None of your ${noun} are marked as ${statusFilter.toLowerCase()} right now.`}
            />
          )}
        </Card>
      )}
    </div>
  )
}
