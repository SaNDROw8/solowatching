import { ImagePlus, Trash2, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  hasEpisodes,
  MEDIA_STATUS_IDS,
  MEDIA_STATUSES,
  MEDIA_TYPE_IDS,
  MEDIA_TYPES,
  type MediaEntry,
  type MediaStatus,
  type MediaType,
} from '../../media'
import { Button } from '../ui/Button'
import { Poster } from './Poster'

const MAX_POSTER_BYTES = 10 * 1024 * 1024
const MAX_YEAR = new Date().getFullYear() + 10

interface MediaFormDialogProps {
  /** The entry being edited, or undefined when adding a new one */
  entry?: MediaEntry
  /** Category preselected for a new entry */
  defaultType: MediaType
  onSave: (entry: MediaEntry) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onClose: () => void
}

interface Draft {
  type: MediaType
  title: string
  status: MediaStatus
  year: string
  episodesWatched: string
  totalEpisodes: string
  rating: string
  notes: string
  favorite: boolean
  poster?: Blob
}

function toDraft(entry: MediaEntry | undefined, defaultType: MediaType): Draft {
  const text = (n?: number) => (n === undefined ? '' : String(n))
  return {
    type: entry?.type ?? defaultType,
    title: entry?.title ?? '',
    status: entry?.status ?? 'planned',
    year: text(entry?.year),
    episodesWatched: text(entry?.episodesWatched),
    totalEpisodes: text(entry?.totalEpisodes),
    rating: text(entry?.rating),
    notes: entry?.notes ?? '',
    favorite: entry?.favorite ?? false,
    poster: entry?.poster,
  }
}

/** Parses an optional whole number; returns null when the text is not a valid one. */
function parseWhole(value: string, min: number, max: number): number | undefined | null {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  const n = Number(trimmed)
  return Number.isInteger(n) && n >= min && n <= max ? n : null
}

const inputClass =
  'h-10 w-full rounded-xl border border-white/[0.07] bg-sidebar px-3 text-sm text-ink placeholder:text-muted/70 transition focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10'

export function MediaFormDialog({ entry, defaultType, onSave, onDelete, onClose }: MediaFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState<Draft>(() => toDraft(entry, defaultType))
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }))
  const episodes = hasEpisodes(draft.type)

  const pickPoster = (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file for the poster.')
    } else if (file.size > MAX_POSTER_BYTES) {
      setError('That image is larger than 10 MB. Please choose a smaller file.')
    } else {
      setError(undefined)
      update('poster', file)
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const title = draft.title.trim()
    const year = parseWhole(draft.year, 1870, MAX_YEAR)
    const episodesWatched = episodes ? parseWhole(draft.episodesWatched, 0, 100000) : undefined
    const totalEpisodes = episodes ? parseWhole(draft.totalEpisodes, 1, 100000) : undefined
    const rating = parseWhole(draft.rating, 1, 10)

    if (!title) return setError('Please enter a title.')
    if (year === null) return setError(`Year must be a whole number between 1870 and ${MAX_YEAR}.`)
    if (episodesWatched === null) return setError('Episodes watched must be a whole number of 0 or more.')
    if (totalEpisodes === null) return setError('Total episodes must be a whole number of 1 or more.')
    if (episodesWatched !== undefined && totalEpisodes !== undefined && episodesWatched > totalEpisodes) {
      return setError('Episodes watched cannot be more than the total number of episodes.')
    }

    const now = Date.now()
    const notes = draft.notes.trim()
    const saved: MediaEntry = {
      id: entry?.id ?? crypto.randomUUID(),
      type: draft.type,
      title,
      status: draft.status,
      year,
      episodesWatched,
      totalEpisodes,
      rating: rating ?? undefined,
      notes: notes || undefined,
      favorite: draft.favorite,
      poster: draft.poster,
      createdAt: entry?.createdAt ?? now,
      updatedAt: now,
    }

    setBusy(true)
    setError(undefined)
    try {
      await onSave(saved)
      onClose()
    } catch {
      setError('Your changes could not be saved in this browser. Please try again.')
      setBusy(false)
    }
  }

  const handleDelete = async () => {
    if (!entry || !window.confirm(`Remove “${entry.title}” from your library? This can't be undone.`)) return
    setBusy(true)
    try {
      await onDelete(entry.id)
      onClose()
    } catch {
      setError('This title could not be removed. Please try again.')
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={titleId}
      className="m-auto max-h-[92vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-white/[0.08] bg-card p-0 text-ink shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={handleSubmit} noValidate>
        <header className="flex items-center justify-between gap-3 border-b border-white/[0.05] px-5 py-4 sm:px-6">
          <h2 id={titleId} className="font-display text-lg font-semibold">
            {entry ? 'Edit title' : 'Add a title'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="grid size-8 place-items-center rounded-lg text-muted hover:bg-white/[0.06] hover:text-ink"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="grid gap-6 px-5 py-5 sm:grid-cols-[160px_1fr] sm:px-6">
          {/* Poster from a local file */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="group relative block w-full overflow-hidden rounded-xl border border-dashed border-white/[0.12] transition hover:border-primary/50 max-sm:mx-auto max-sm:max-w-[160px]"
              aria-label={draft.poster ? 'Change poster' : 'Choose a poster image from your computer'}
            >
              <Poster poster={draft.poster} type={draft.type} title={draft.title || 'this title'} className="aspect-[2/3] w-full" />
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-black/60 py-2 text-xs font-medium text-ink opacity-90 backdrop-blur-sm transition group-hover:opacity-100">
                <ImagePlus className="size-3.5" /> {draft.poster ? 'Change poster' : 'Choose poster'}
              </span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => pickPoster(e.target.files?.[0])}
            />
            {draft.poster ? (
              <button
                type="button"
                onClick={() => update('poster', undefined)}
                className="w-full text-center text-xs text-muted hover:text-ink"
              >
                Remove poster
              </button>
            ) : (
              <p className="text-center text-[11px] leading-snug text-muted/80">Optional. An image from your computer.</p>
            )}
          </div>

          <div className="space-y-4">
            <Field label="Title">
              <input
                autoFocus
                required
                maxLength={200}
                value={draft.title}
                onChange={(e) => update('title', e.target.value)}
                className={inputClass}
                placeholder="e.g. The title you watched"
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Category">
                <select value={draft.type} onChange={(e) => update('type', e.target.value as MediaType)} className={inputClass}>
                  {MEDIA_TYPE_IDS.map((id) => (
                    <option key={id} value={id}>
                      {MEDIA_TYPES[id].label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Status">
                <select value={draft.status} onChange={(e) => update('status', e.target.value as MediaStatus)} className={inputClass}>
                  {MEDIA_STATUS_IDS.map((id) => (
                    <option key={id} value={id}>
                      {MEDIA_STATUSES[id].label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Year" optional>
                <input
                  inputMode="numeric"
                  value={draft.year}
                  onChange={(e) => update('year', e.target.value)}
                  className={inputClass}
                  placeholder="YYYY"
                />
              </Field>
              <Field label="Your rating" optional>
                <select value={draft.rating} onChange={(e) => update('rating', e.target.value)} className={inputClass}>
                  <option value="">Not rated</option>
                  {Array.from({ length: 10 }, (_, i) => 10 - i).map((n) => (
                    <option key={n} value={n}>
                      {n} / 10
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {episodes && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Episodes watched" optional>
                  <input
                    inputMode="numeric"
                    value={draft.episodesWatched}
                    onChange={(e) => update('episodesWatched', e.target.value)}
                    className={inputClass}
                    placeholder="0"
                  />
                </Field>
                <Field label="Total episodes" optional>
                  <input
                    inputMode="numeric"
                    value={draft.totalEpisodes}
                    onChange={(e) => update('totalEpisodes', e.target.value)}
                    className={inputClass}
                    placeholder="Unknown"
                  />
                </Field>
              </div>
            )}

            <Field label="Notes" optional>
              <textarea
                rows={3}
                maxLength={2000}
                value={draft.notes}
                onChange={(e) => update('notes', e.target.value)}
                className={`${inputClass} h-auto resize-y py-2`}
                placeholder="Anything you want to remember"
              />
            </Field>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
              <input
                type="checkbox"
                checked={draft.favorite}
                onChange={(e) => update('favorite', e.target.checked)}
                className="size-4 rounded accent-[var(--color-primary)]"
              />
              Mark as favorite
            </label>
          </div>
        </div>

        {error && (
          <p role="alert" className="mx-5 mb-4 rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-sm text-rose-200 sm:mx-6">
            {error}
          </p>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.05] px-5 py-4 sm:px-6">
          {entry ? (
            <Button variant="danger" onClick={handleDelete} disabled={busy}>
              <Trash2 className="size-4" /> Remove title
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {entry ? 'Save changes' : 'Add to library'}
            </Button>
          </div>
        </footer>
      </form>
    </dialog>
  )
}

interface FieldProps {
  label: string
  optional?: boolean
  children: ReactNode
}

function Field({ label, optional = false, children }: FieldProps) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-baseline gap-1.5 text-xs font-medium text-muted">
        {label}
        {optional && <span className="text-[11px] text-muted/60">optional</span>}
      </span>
      {children}
    </label>
  )
}
