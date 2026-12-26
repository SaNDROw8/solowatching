import { ImagePlus, Trash2, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import {
  hasEpisodes,
  MEDIA_STATUS_IDS,
  MEDIA_TYPE_IDS,
  type MediaEntry,
  type MediaStatus,
  type MediaType,
} from '../../media'
import { findPoster, POSTER_SOURCE_LABELS, type PosterSource } from '../../lib/posterSearch'
import { Button } from '../ui/Button'
import { Poster } from './Poster'

const MAX_POSTER_BYTES = 10 * 1024 * 1024
const MAX_YEAR = new Date().getFullYear() + 10
const POSTER_LOOKUP_DELAY_MS = 600
/** Matches the dialog-exit / backdrop-exit CSS fade-out duration */
const DIALOG_EXIT_MS = 180

type PosterLookup =
  | { status: 'idle' | 'searching' | 'empty' | 'error' }
  | { status: 'found'; source: PosterSource }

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
  'h-9 w-full rounded-lg border border-line bg-sidebar px-3 text-sm text-ink transition-[border-color,box-shadow,background-color] duration-200 ease-smooth placeholder:text-muted/60 hover:border-white/15 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20'

export function MediaFormDialog({ entry, defaultType, onSave, onDelete, onClose }: MediaFormDialogProps) {
  const { m } = useI18n()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const posterOriginRef = useRef<'none' | 'manual' | 'auto'>('none')
  const [draft, setDraft] = useState<Draft>(() => toDraft(entry, defaultType))
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [manualPoster, setManualPoster] = useState(false)
  const [lookup, setLookup] = useState<PosterLookup>({ status: 'idle' })
  const [closing, setClosing] = useState(false)
  const closingRef = useRef(false)
  const closeTimerRef = useRef<number | undefined>(undefined)
  const titleId = useId()
  const isNew = entry === undefined
  const trimmedTitle = draft.title.trim()

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  // Cancel the fade-out timer if the dialog unmounts early
  useEffect(
    () => () => {
      if (closeTimerRef.current !== undefined) window.clearTimeout(closeTimerRef.current)
    },
    [],
  )

  // Fade the dialog out before asking the app to unmount it
  const requestClose = () => {
    if (closingRef.current) return
    closingRef.current = true
    setClosing(true)
    closeTimerRef.current = window.setTimeout(onClose, DIALOG_EXIT_MS + 10)
  }

  // While adding a new title, look up a poster from free sources after the user pauses typing.
  useEffect(() => {
    if (!isNew || manualPoster) return
    if (trimmedTitle.length < 2) {
      if (posterOriginRef.current === 'auto') {
        posterOriginRef.current = 'none'
        setDraft((d) => ({ ...d, poster: undefined }))
      }
      setLookup({ status: 'idle' })
      return
    }

    const controller = new AbortController()
    setLookup({ status: 'searching' })
    const timer = window.setTimeout(() => {
      findPoster(draft.type, trimmedTitle, controller.signal)
        .then((result) => {
          if (controller.signal.aborted) return
          if (result.status === 'found') {
            posterOriginRef.current = 'auto'
            setDraft((d) => ({ ...d, poster: result.blob }))
            setLookup({ status: 'found', source: result.source })
            return
          }
          if (posterOriginRef.current === 'auto') {
            posterOriginRef.current = 'none'
            setDraft((d) => ({ ...d, poster: undefined }))
          }
          setLookup({ status: result.status === 'error' ? 'error' : 'empty' })
        })
        .catch(() => {
          if (controller.signal.aborted) return
          if (posterOriginRef.current === 'auto') {
            posterOriginRef.current = 'none'
            setDraft((d) => ({ ...d, poster: undefined }))
          }
          setLookup({ status: 'error' })
        })
    }, POSTER_LOOKUP_DELAY_MS)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [isNew, manualPoster, trimmedTitle, draft.type])

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }))
  const episodes = hasEpisodes(draft.type)

  const pickPoster = (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError(m.form.poster.notImage)
    } else if (file.size > MAX_POSTER_BYTES) {
      setError(m.form.poster.tooLarge)
    } else {
      setError(undefined)
      setManualPoster(true)
      posterOriginRef.current = 'manual'
      setLookup({ status: 'idle' })
      update('poster', file)
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  const removePoster = () => {
    setManualPoster(true)
    posterOriginRef.current = 'none'
    setLookup({ status: 'idle' })
    update('poster', undefined)
  }

  const posterHint =
    lookup.status === 'searching'
      ? m.form.poster.searching
      : lookup.status === 'found'
        ? m.form.poster.fromSource(POSTER_SOURCE_LABELS[lookup.source])
        : lookup.status === 'empty'
          ? m.form.poster.notFound
          : lookup.status === 'error'
            ? m.form.poster.lookupError
            : draft.poster
              ? m.form.poster.fromComputer
              : m.form.poster.optional

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const title = draft.title.trim()
    const year = parseWhole(draft.year, 1870, MAX_YEAR)
    const episodesWatched = episodes ? parseWhole(draft.episodesWatched, 0, 100000) : undefined
    const totalEpisodes = episodes ? parseWhole(draft.totalEpisodes, 1, 100000) : undefined
    const rating = parseWhole(draft.rating, 1, 10)

    if (!title) return setError(m.form.errors.titleRequired)
    if (year === null) return setError(m.form.errors.yearRange(MAX_YEAR))
    if (episodesWatched === null) return setError(m.form.errors.episodesWatched)
    if (totalEpisodes === null) return setError(m.form.errors.totalEpisodes)
    if (episodesWatched !== undefined && totalEpisodes !== undefined && episodesWatched > totalEpisodes) {
      return setError(m.form.errors.watchedMoreThanTotal)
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
      requestClose()
    } catch {
      setError(m.form.errors.saveFailed)
      setBusy(false)
    }
  }

  const handleDelete = async () => {
    if (!entry || !window.confirm(m.form.deleteConfirm(entry.title))) return
    setBusy(true)
    try {
      await onDelete(entry.id)
      requestClose()
    } catch {
      setError(m.form.errors.deleteFailed)
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        requestClose()
      }}
      data-closing={closing ? 'true' : undefined}
      aria-labelledby={titleId}
      className="m-auto max-h-[92vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-xl border border-line bg-card p-0 text-ink shadow-xl backdrop:bg-black/60"
    >
      <form onSubmit={handleSubmit} noValidate>
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5 sm:px-6">
          <h2 id={titleId} className="font-display text-lg font-semibold">
            {entry ? m.form.editTitle : m.form.addTitle}
          </h2>
          <button
            type="button"
            onClick={requestClose}
            className="grid size-8 place-items-center rounded-lg text-muted transition-[color,background-color,scale] duration-200 ease-smooth hover:bg-white/[0.06] hover:text-ink active:scale-95 motion-reduce:active:scale-100"
            aria-label={m.common.close}
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="grid gap-5 px-5 py-5 sm:grid-cols-[150px_1fr] sm:px-6">
          {/* Poster from a local file or automatic lookup */}
          <div className="space-y-2">
            <div className="group relative block w-full max-sm:mx-auto max-sm:max-w-[150px]">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="relative block w-full overflow-hidden rounded-lg border border-dashed border-line transition-[border-color] duration-200 ease-smooth hover:border-primary/50"
                aria-label={draft.poster ? m.form.poster.changeAria : m.form.poster.chooseAria}
              >
                <Poster
                  poster={draft.poster}
                  type={draft.type}
                  title={draft.title || m.form.poster.untitled}
                  className="aspect-[2/3] w-full"
                  imageClassName="scale-100 transition-[scale,filter] duration-200 ease-smooth group-hover:scale-[1.03] group-hover:brightness-105 motion-reduce:group-hover:scale-100"
                />
                <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-canvas/85 py-2 text-xs font-medium text-ink">
                  <ImagePlus className="size-3.5" aria-hidden />{' '}
                  {draft.poster ? m.form.poster.change : m.form.poster.choose}
                </span>
              </button>
              {draft.poster && (
                <button
                  type="button"
                  onClick={removePoster}
                  className="absolute right-1.5 top-1.5 grid size-6 scale-100 place-items-center rounded-md border border-line bg-canvas text-muted transition-[opacity,color,border-color,scale] duration-200 ease-smooth hover:scale-105 hover:border-primary/40 hover:text-ink active:scale-95 motion-reduce:hover:scale-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                  aria-label={m.form.poster.remove}
                  title={m.form.poster.remove}
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => pickPoster(e.target.files?.[0])}
            />
            <p className="text-center text-[11px] leading-snug text-muted/80" aria-live="polite">
              {posterHint}
            </p>
          </div>

          <div className="space-y-3.5">
            <Field label={m.form.fields.title}>
              <input
                autoFocus
                required
                maxLength={200}
                value={draft.title}
                onChange={(e) => update('title', e.target.value)}
                className={inputClass}
                placeholder={m.form.fields.titlePlaceholder}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label={m.form.fields.category}>
                <select value={draft.type} onChange={(e) => update('type', e.target.value as MediaType)} className={inputClass}>
                  {MEDIA_TYPE_IDS.map((id) => (
                    <option key={id} value={id}>
                      {m.types[id]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={m.form.fields.status}>
                <select value={draft.status} onChange={(e) => update('status', e.target.value as MediaStatus)} className={inputClass}>
                  {MEDIA_STATUS_IDS.map((id) => (
                    <option key={id} value={id}>
                      {m.statuses[id]}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label={m.form.fields.year} optional>
                <input
                  inputMode="numeric"
                  value={draft.year}
                  onChange={(e) => update('year', e.target.value)}
                  className={inputClass}
                  placeholder={m.form.fields.yearPlaceholder}
                />
              </Field>
              <Field label={m.form.fields.rating} optional>
                <select value={draft.rating} onChange={(e) => update('rating', e.target.value)} className={inputClass}>
                  <option value="">{m.form.fields.notRated}</option>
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
                <Field label={m.form.fields.episodesWatched} optional>
                  <input
                    inputMode="numeric"
                    value={draft.episodesWatched}
                    onChange={(e) => update('episodesWatched', e.target.value)}
                    className={inputClass}
                    placeholder="0"
                  />
                </Field>
                <Field label={m.form.fields.totalEpisodes} optional>
                  <input
                    inputMode="numeric"
                    value={draft.totalEpisodes}
                    onChange={(e) => update('totalEpisodes', e.target.value)}
                    className={inputClass}
                    placeholder={m.form.fields.totalEpisodesPlaceholder}
                  />
                </Field>
              </div>
            )}

            <Field label={m.form.fields.notes} optional>
              <textarea
                rows={3}
                maxLength={2000}
                value={draft.notes}
                onChange={(e) => update('notes', e.target.value)}
                className={`${inputClass} h-auto resize-y py-2`}
                placeholder={m.form.fields.notesPlaceholder}
              />
            </Field>

            <label className="group flex cursor-pointer items-center gap-2.5 text-sm text-ink">
              <input
                type="checkbox"
                checked={draft.favorite}
                onChange={(e) => update('favorite', e.target.checked)}
                className="size-4 scale-100 rounded accent-[var(--color-primary)] transition-[scale] duration-200 ease-smooth group-hover:scale-110 motion-reduce:group-hover:scale-100"
              />
              {m.form.fields.favorite}
            </label>
          </div>
        </div>

        {error && (
          <p role="alert" className="animate-rise mx-5 mb-4 rounded-lg border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-sm text-rose-200 sm:mx-6">
            {error}
          </p>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5 sm:px-6">
          {entry ? (
            <Button variant="danger" onClick={handleDelete} disabled={busy}>
              <Trash2 className="size-4" aria-hidden /> {m.form.remove}
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={requestClose} disabled={busy}>
              {m.common.cancel}
            </Button>
            <Button type="submit" disabled={busy}>
              {entry ? m.form.saveChanges : m.form.addToLibrary}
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
  const { m } = useI18n()
  return (
    <label className="block space-y-1.5">
      <span className="flex items-baseline gap-1.5 text-xs font-medium text-muted">
        {label}
        {optional && <span className="text-[11px] text-muted/60">{m.common.optional}</span>}
      </span>
      {children}
    </label>
  )
}
