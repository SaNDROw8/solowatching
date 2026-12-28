import { LayoutGrid, Library, List, Plus, SearchX } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { LibraryListView } from '../components/media/LibraryListView'
import { MediaCard } from '../components/media/MediaCard'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { FilterTabs } from '../components/ui/FilterTabs'
import { useI18n, type CountNoun } from '../i18n'
import { MEDIA_STATUS_IDS, MEDIA_TYPE_IDS, type MediaEntry, type MediaStatus, type MediaType } from '../media'

type TypeFilter = 'all' | MediaType
type StatusFilter = 'all' | MediaStatus
type LibraryView = 'grid' | 'list'

const VIEW_STORAGE_KEY = 'solowatching:library-view'

interface LibraryPageProps {
  entries: MediaEntry[]
  search: string
  onAdd: () => void
  onOpen: (entry: MediaEntry) => void
}

/** "/library#watching" opens the library already filtered to Watching */
function initialStatusFilter(): StatusFilter {
  const hash = window.location.hash.slice(1)
  return MEDIA_STATUS_IDS.find((id) => id === hash) ?? 'all'
}

function initialView(): LibraryView {
  try {
    const saved = window.localStorage.getItem(VIEW_STORAGE_KEY)
    if (saved === 'grid' || saved === 'list') return saved
  } catch {
    // localStorage may be unavailable in some private modes
  }
  return 'grid'
}

export function LibraryPage({ entries, search, onAdd, onOpen }: LibraryPageProps) {
  const { m } = useI18n()
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(initialStatusFilter)
  const [view, setView] = useState<LibraryView>(initialView)
  const query = search.trim()
  const needle = query.toLowerCase()
  const type = typeFilter === 'all' ? undefined : typeFilter
  const status = statusFilter === 'all' ? undefined : statusFilter

  useEffect(() => {
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, view)
    } catch {
      // View still switches for this session when storage is unavailable
    }
  }, [view])

  const typeOptions = [
    { value: 'all' as const, label: m.common.all },
    ...MEDIA_TYPE_IDS.map((id) => ({ value: id, label: m.library.typeLabels[id] })),
  ]
  const statusOptions = [
    { value: 'all' as const, label: m.common.all },
    ...MEDIA_STATUS_IDS.map((id) => ({ value: id, label: m.statuses[id] })),
  ]
  const viewOptions = [
    { value: 'grid' as const, label: m.library.viewGrid, icon: LayoutGrid },
    { value: 'list' as const, label: m.library.viewList, icon: List },
  ]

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

  const noun: CountNoun = type ?? 'titles'
  const addButton = (
    <Button onClick={onAdd}>
      <Plus className="size-4" aria-hidden /> {m.common.addTitle}
    </Button>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <FilterTabs
            label={m.library.filterCategory}
            options={typeOptions}
            value={typeFilter}
            onChange={(next) => {
              clearHash()
              setTypeFilter(next)
            }}
          />
          <div className="ml-auto flex items-center gap-3 sm:gap-4">
            <p className="whitespace-nowrap text-sm text-muted">
              <span className="font-display text-base font-semibold tabular-nums text-ink">{visible.length}</span>{' '}
              {m.common.noun(noun, visible.length)}
            </p>
            {addButton}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterTabs
            label={m.library.filterStatus}
            options={statusOptions}
            value={statusFilter}
            onChange={(next) => {
              clearHash()
              setStatusFilter(next)
            }}
          />
          <FilterTabs
            label={m.library.viewLabel}
            options={viewOptions}
            value={view}
            onChange={setView}
          />
        </div>
      </div>

      {visible.length > 0 ? (
        view === 'list' ? (
          <LibraryListView entries={visible} onOpen={onOpen} />
        ) : (
          <div className="stagger-in grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 xl:gap-5 2xl:grid-cols-6">
            {visible.map((entry) => (
              <MediaCard key={entry.id} entry={entry} onOpen={onOpen} />
            ))}
          </div>
        )
      ) : query ? (
        <EmptyState
          icon={SearchX}
          title={m.library.noResults(query)}
          description={inSection.length === 0 ? m.library.searchEmpty(noun) : m.library.searchNoMatch(noun, status)}
        />
      ) : inSection.length === 0 ? (
        <EmptyState
          icon={Library}
          title={m.library.emptySectionTitle(noun)}
          description={m.library.emptySectionDescription(noun)}
          action={addButton}
        />
      ) : status ? (
        <EmptyState
          icon={Library}
          title={m.library.emptyFilterTitle(noun, status)}
          description={m.library.emptyFilterDescription(noun, status)}
        />
      ) : null}
    </div>
  )
}
