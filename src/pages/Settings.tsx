import {
  Database,
  Download,
  ExternalLink,
  Images,
  Info,
  LibraryBig,
  Palette,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { FilterTabs } from '../components/ui/FilterTabs'
import { LanguageSwitch } from '../components/ui/LanguageSwitch'
import { Switch } from '../components/ui/Switch'
import { useI18n } from '../i18n'
import { useTheme } from '../theme'
import { BackupError, downloadLibraryBackup, parseLibraryBackup } from '../lib/backup'
import { loadMissingPosters, type PosterBackfillProgress } from '../lib/posterBackfill'
import { readPosterQuality, writePosterQuality } from '../lib/posterQuality'
import {
  importFromShikimori,
  ShikimoriImportError,
  type ShikimoriImportErrorCode,
  type ShikimoriImportProgress,
} from '../lib/shikimoriImport'
import { getStoragePersistence, requestPersistentStorage, type StoragePersistence } from '../lib/storage'
import type { MediaEntry } from '../media'

type PersistenceDisplay = StoragePersistence | 'checking'

interface SettingRowProps {
  label: string
  description: ReactNode
  value?: string
  action?: ReactNode
}

function SettingRow({ label, description, value, action }: SettingRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-5">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink">{label}</p>
        <p className="mt-0.5 text-xs text-muted">{description}</p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
        {value && (
          <span className="rounded-md border border-line bg-sidebar px-2.5 py-1 text-xs font-medium text-muted">
            {value}
          </span>
        )}
        {action}
      </div>
    </div>
  )
}

type SettingsCategory = 'appearance' | 'library' | 'data' | 'about'

const CATEGORY_STORAGE_KEY = 'solowatching:settings-category'
const SETTINGS_CATEGORIES: readonly SettingsCategory[] = ['appearance', 'library', 'data', 'about']

function initialCategory(): SettingsCategory {
  try {
    const saved = window.localStorage.getItem(CATEGORY_STORAGE_KEY)
    if (SETTINGS_CATEGORIES.includes(saved as SettingsCategory)) return saved as SettingsCategory
  } catch {
    // localStorage may be unavailable in some private modes
  }
  return 'appearance'
}

interface SettingsProps {
  entries: MediaEntry[]
  onRestore: (entries: MediaEntry[]) => Promise<void>
  onClear: () => Promise<void>
  onSaveMany: (entries: MediaEntry[]) => Promise<void>
}

type BackupStatus =
  | { state: 'idle' }
  | { state: 'saving' }
  | { state: 'saved'; filename: string }
  | { state: 'importing' }
  | { state: 'imported'; count: number; filename: string }
  | { state: 'error'; message: string }

type ShikimoriStatus =
  | { state: 'idle' }
  | { state: 'importing'; progress?: ShikimoriImportProgress }
  | { state: 'imported'; total: number; added: number; updated: number; skipped: number }
  | { state: 'error'; code: ShikimoriImportErrorCode | 'saveFailed' }

type PostersStatus =
  | { state: 'idle' }
  | { state: 'loading'; progress?: PosterBackfillProgress }
  | { state: 'done'; found: number; failed: number }
  | { state: 'error' }

type ClearStatus = { state: 'idle' } | { state: 'clearing' } | { state: 'cleared' } | { state: 'error' }

export function Settings({ entries, onRestore, onClear, onSaveMany }: SettingsProps) {
  const { m } = useI18n()
  const { theme, setTheme } = useTheme()
  const newYear = theme === 'new-year'
  const [category, setCategory] = useState<SettingsCategory>(initialCategory)
  const [persistence, setPersistence] = useState<PersistenceDisplay>('checking')
  const [requesting, setRequesting] = useState(false)
  const [declined, setDeclined] = useState(false)
  const [backup, setBackup] = useState<BackupStatus>({ state: 'idle' })
  const [shikimoriInput, setShikimoriInput] = useState('')
  const [shikimori, setShikimori] = useState<ShikimoriStatus>({ state: 'idle' })
  const [posters, setPosters] = useState<PostersStatus>({ state: 'idle' })
  const [hdPosters, setHdPosters] = useState(() => readPosterQuality() === 'hd')
  const [clear, setClear] = useState<ClearStatus>({ state: 'idle' })
  const fileRef = useRef<HTMLInputElement>(null)
  const shikimoriAbortRef = useRef<AbortController | undefined>(undefined)
  const postersAbortRef = useRef<AbortController | undefined>(undefined)

  useEffect(() => {
    let cancelled = false
    void getStoragePersistence().then((state) => {
      if (!cancelled) setPersistence(state)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(
    () => () => {
      shikimoriAbortRef.current?.abort()
      postersAbortRef.current?.abort()
    },
    [],
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(CATEGORY_STORAGE_KEY, category)
    } catch {
      // Category still switches for this session when storage is unavailable
    }
  }, [category])

  const backupErrorMessage = (error: unknown, fallback: string): string => {
    if (error instanceof BackupError) {
      const errors = m.settings.backup.errors
      switch (error.code) {
        case 'invalidJson':
          return errors.invalidJson
        case 'notBackup':
          return errors.notBackup
        case 'unsupportedVersion':
          return errors.unsupportedVersion
        case 'invalidEntry':
          return errors.invalidEntry(error.entry ?? 1)
        case 'invalidPoster':
          return errors.invalidPoster
        case 'unreadablePoster':
          return errors.unreadablePoster
      }
    }
    return fallback
  }

  const protectLibrary = async () => {
    setRequesting(true)
    try {
      const granted = await requestPersistentStorage()
      const state = await getStoragePersistence()
      setPersistence(state)
      setDeclined(!granted && state === 'best-effort')
    } finally {
      setRequesting(false)
    }
  }

  const saveBackup = async () => {
    setBackup({ state: 'saving' })
    try {
      const filename = await downloadLibraryBackup(entries)
      setBackup({ state: 'saved', filename })
    } catch (error) {
      setBackup({
        state: 'error',
        message: backupErrorMessage(error, m.settings.backup.createError),
      })
    }
  }

  const chooseBackupFile = () => {
    setBackup({ state: 'idle' })
    fileRef.current?.click()
  }

  const importBackup = async (file: File | undefined) => {
    if (!file) return
    setBackup({ state: 'importing' })
    try {
      const restored = parseLibraryBackup(await file.text())
      if (restored.length === 0) {
        setBackup({ state: 'error', message: m.settings.backup.emptyBackupError })
        return
      }
      if (entries.length > 0) {
        const confirmed = window.confirm(
          m.settings.backup.confirmReplace(entries.length, restored.length, file.name),
        )
        if (!confirmed) {
          setBackup({ state: 'idle' })
          return
        }
      }
      await onRestore(restored)
      setBackup({ state: 'imported', count: restored.length, filename: file.name })
    } catch (error) {
      setBackup({
        state: 'error',
        message: backupErrorMessage(error, m.settings.backup.importError),
      })
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const importShikimori = async () => {
    const controller = new AbortController()
    shikimoriAbortRef.current?.abort()
    shikimoriAbortRef.current = controller
    setShikimori({ state: 'importing', progress: { phase: 'list' } })
    try {
      const result = await importFromShikimori(shikimoriInput, entries, {
        signal: controller.signal,
        quality: hdPosters ? 'hd' : 'standard',
        onProgress: (progress) => {
          if (controller.signal.aborted) return
          setShikimori((current) => (current.state === 'importing' ? { state: 'importing', progress } : current))
        },
      })
      if (controller.signal.aborted) return
      if (result.upserts.length > 0) {
        try {
          await onSaveMany(result.upserts)
        } catch {
          setShikimori({ state: 'error', code: 'saveFailed' })
          return
        }
      }
      if (controller.signal.aborted) return
      setShikimori({
        state: 'imported',
        total: result.added + result.updated + result.skipped,
        added: result.added,
        updated: result.updated,
        skipped: result.skipped,
      })
    } catch (error) {
      if (controller.signal.aborted) return
      if (error instanceof ShikimoriImportError) {
        setShikimori({ state: 'error', code: error.code })
      } else if (error instanceof DOMException && error.name === 'AbortError') {
        return
      } else {
        setShikimori({ state: 'error', code: 'network' })
      }
    } finally {
      if (shikimoriAbortRef.current === controller) shikimoriAbortRef.current = undefined
    }
  }

  const loadPosters = async () => {
    const controller = new AbortController()
    postersAbortRef.current?.abort()
    postersAbortRef.current = controller
    setPosters({ state: 'loading' })
    try {
      const result = await loadMissingPosters(entries, {
        signal: controller.signal,
        quality: hdPosters ? 'hd' : 'standard',
        onProgress: (progress) => {
          if (controller.signal.aborted) return
          setPosters((current) => (current.state === 'loading' ? { state: 'loading', progress } : current))
        },
        onUpdate: async (updated) => {
          if (controller.signal.aborted) return
          await onSaveMany(updated)
        },
      })
      if (controller.signal.aborted) return
      setPosters({ state: 'done', found: result.found, failed: result.failed })
    } catch (error) {
      if (controller.signal.aborted) return
      if (error instanceof DOMException && error.name === 'AbortError') return
      setPosters({ state: 'error' })
    } finally {
      if (postersAbortRef.current === controller) postersAbortRef.current = undefined
    }
  }

  const clearLibrary = async () => {
    if (entries.length === 0) return
    const confirmed = window.confirm(m.settings.clearLibrary.confirm(entries.length))
    if (!confirmed) return
    setClear({ state: 'clearing' })
    try {
      await onClear()
      setClear({ state: 'cleared' })
    } catch {
      setClear({ state: 'error' })
    }
  }

  const clearing = clear.state === 'clearing'
  const backupBusy = backup.state === 'saving' || backup.state === 'importing' || clearing
  const shikimoriBusy = shikimori.state === 'importing'
  const postersBusy = posters.state === 'loading'
  const dataBusy = shikimoriBusy || postersBusy || clearing
  const missingPosters = entries.filter((entry) => !entry.poster).length

  const persistenceInfo = m.settings.persistentStorage.states[persistence]
  const persistenceDescription =
    declined && persistence === 'best-effort' ? m.settings.persistentStorage.declined : persistenceInfo.description

  const categoryOptions = [
    { value: 'appearance' as const, label: m.settings.appearance, icon: Palette },
    { value: 'library' as const, label: m.settings.library, icon: LibraryBig },
    { value: 'data' as const, label: m.settings.dataAndStorage, icon: Database },
    { value: 'about' as const, label: m.settings.about, icon: Info },
  ]

  return (
    <div className="max-w-3xl space-y-4">
      <FilterTabs
        label={m.settings.categoriesLabel}
        options={categoryOptions}
        value={category}
        onChange={setCategory}
      />

      {category === 'appearance' && (
        <Card className="divide-y divide-line overflow-hidden">
          <SettingRow
            label={m.settings.language.label}
            description={m.settings.language.description}
            action={<LanguageSwitch />}
          />
          <SettingRow
            label={m.settings.theme.label}
            description={m.settings.theme.description}
            value={m.settings.theme.value}
          />
          <SettingRow
            label={m.settings.newYear.label}
            description={m.settings.newYear.description}
            action={
              <Switch
                checked={newYear}
                onChange={(checked) => setTheme(checked ? 'new-year' : 'dark')}
                label={m.settings.newYear.toggleLabel}
              />
            }
          />
          <SettingRow
            label={m.settings.accent.label}
            description={m.settings.accent.description}
            value={newYear ? m.settings.accent.newYearValue : m.settings.accent.value}
          />
        </Card>
      )}

      {category === 'library' && (
        <Card className="divide-y divide-line overflow-hidden">
          <SettingRow
            label={m.settings.shikimori.label}
            description={
              <>
                {m.settings.shikimori.description}
                {shikimori.state === 'importing' && (
                  <span role="status" className="mt-1 block text-muted">
                    {shikimori.progress?.phase === 'posters' && (shikimori.progress.total ?? 0) > 0
                      ? m.settings.shikimori.loadingPosters(
                          shikimori.progress.done ?? 0,
                          shikimori.progress.total ?? 0,
                        )
                      : m.settings.shikimori.loadingList}
                  </span>
                )}
                {shikimori.state === 'imported' && (
                  <span role="status" className="mt-1 block text-emerald-300">
                    {m.settings.shikimori.imported(
                      shikimori.total,
                      shikimori.added,
                      shikimori.updated,
                      shikimori.skipped,
                    )}
                  </span>
                )}
                {shikimori.state === 'error' && (
                  <span role="alert" className="mt-1 block text-rose-300">
                    {m.settings.shikimori.errors[shikimori.code]}
                  </span>
                )}
              </>
            }
            action={
              <form
                className="flex flex-wrap items-center justify-end gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  void importShikimori()
                }}
              >
                <input
                  type="text"
                  value={shikimoriInput}
                  onChange={(e) => setShikimoriInput(e.target.value)}
                  placeholder={m.settings.shikimori.placeholder}
                  aria-label={m.settings.shikimori.inputLabel}
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={200}
                  disabled={dataBusy}
                  className="h-9 w-52 rounded-lg border border-line bg-sidebar px-3 text-sm text-ink transition-[border-color,box-shadow,background-color] duration-200 ease-smooth placeholder:text-muted/60 hover:border-white/15 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
                />
                <Button type="submit" variant="ghost" disabled={dataBusy}>
                  <RefreshCw className={`size-4 ${shikimoriBusy ? 'animate-spin' : ''}`} aria-hidden />
                  {shikimoriBusy ? m.settings.shikimori.importing : m.settings.shikimori.import}
                </Button>
              </form>
            }
          />
          <SettingRow
            label={m.settings.hdPosters.label}
            description={m.settings.hdPosters.description}
            action={
              <Switch
                checked={hdPosters}
                onChange={(checked) => {
                  setHdPosters(checked)
                  writePosterQuality(checked ? 'hd' : 'standard')
                }}
                label={m.settings.hdPosters.toggleLabel}
              />
            }
          />
          <SettingRow
            label={m.settings.posters.label}
            description={
              <>
                {m.settings.posters.description}
                {posters.state === 'loading' && (
                  <span role="status" className="mt-1 block text-muted">
                    {posters.progress && posters.progress.total > 0
                      ? m.settings.posters.progress(posters.progress.done, posters.progress.total)
                      : m.settings.posters.loading}
                  </span>
                )}
                {posters.state === 'done' && (
                  <span role="status" className="mt-1 block text-emerald-300">
                    {m.settings.posters.done(posters.found, posters.failed)}
                  </span>
                )}
                {posters.state === 'error' && (
                  <span role="alert" className="mt-1 block text-rose-300">
                    {m.settings.posters.error}
                  </span>
                )}
              </>
            }
            value={
              entries.length === 0
                ? m.settings.posters.empty
                : missingPosters === 0
                  ? m.settings.posters.allSet
                  : m.settings.posters.missing(missingPosters)
            }
            action={
              <Button
                variant="ghost"
                onClick={() => void loadPosters()}
                disabled={missingPosters === 0 || dataBusy}
              >
                <Images className="size-4" aria-hidden />
                {postersBusy ? m.settings.posters.loading : m.settings.posters.load}
              </Button>
            }
          />
        </Card>
      )}

      {category === 'data' && (
        <Card className="divide-y divide-line overflow-hidden">
          <SettingRow
            label={m.settings.storageLocation.label}
            description={m.settings.storageLocation.description}
            value={m.settings.storageLocation.value}
          />
          <SettingRow
            label={m.settings.persistentStorage.label}
            description={persistenceDescription}
            value={persistenceInfo.label}
            action={
              persistence === 'best-effort' ? (
                <Button variant="ghost" onClick={protectLibrary} disabled={requesting}>
                  {requesting ? m.settings.persistentStorage.requesting : m.settings.persistentStorage.protect}
                </Button>
              ) : undefined
            }
          />
          <SettingRow
            label={m.settings.backup.label}
            description={
              <>
                {m.settings.backup.description}
                {backup.state === 'saved' && (
                  <span role="status" className="mt-1 block text-emerald-300">
                    {m.settings.backup.downloaded(backup.filename)}
                  </span>
                )}
                {backup.state === 'imported' && (
                  <span role="status" className="mt-1 block text-emerald-300">
                    {m.settings.backup.imported(backup.count, backup.filename)}
                  </span>
                )}
                {backup.state === 'error' && (
                  <span role="alert" className="mt-1 block text-rose-300">
                    {backup.message}
                  </span>
                )}
              </>
            }
            value={entries.length === 0 ? m.settings.backup.empty : m.common.count('titles', entries.length)}
            action={
              <>
                <Button
                  variant="ghost"
                  onClick={saveBackup}
                  disabled={entries.length === 0 || backupBusy}
                  title={entries.length === 0 ? m.settings.backup.downloadDisabledHint : undefined}
                >
                  <Download className="size-4" aria-hidden />
                  {backup.state === 'saving' ? m.settings.backup.preparing : m.settings.backup.download}
                </Button>
                <Button variant="ghost" onClick={chooseBackupFile} disabled={backupBusy}>
                  <Upload className="size-4" aria-hidden />
                  {backup.state === 'importing' ? m.settings.backup.importing : m.settings.backup.import}
                </Button>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => void importBackup(e.target.files?.[0])}
                />
              </>
            }
          />
          <SettingRow
            label={m.settings.clearLibrary.label}
            description={
              <>
                {m.settings.clearLibrary.description}
                {clear.state === 'cleared' && entries.length === 0 && (
                  <span role="status" className="mt-1 block text-emerald-300">
                    {m.settings.clearLibrary.cleared}
                  </span>
                )}
                {clear.state === 'error' && (
                  <span role="alert" className="mt-1 block text-rose-300">
                    {m.settings.clearLibrary.error}
                  </span>
                )}
              </>
            }
            action={
              <Button
                variant="danger"
                onClick={() => void clearLibrary()}
                disabled={entries.length === 0 || backupBusy || dataBusy}
              >
                <Trash2 className="size-4" aria-hidden />
                {clearing ? m.settings.clearLibrary.clearing : m.settings.clearLibrary.action}
              </Button>
            }
          />
        </Card>
      )}

      {category === 'about' && (
        <Card className="divide-y divide-line overflow-hidden">
          <SettingRow
            label={m.settings.version.label}
            description={m.settings.version.description}
            value={m.settings.version.value}
          />
          <SettingRow
            label={m.settings.account.label}
            description={m.settings.account.description}
            value={m.settings.account.value}
          />
          <SettingRow
            label={m.settings.github.label}
            description={m.settings.github.description}
            action={
              <a
                href="https://github.com/SaNDROw8/solowatching"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-line px-3.5 py-2 text-sm font-medium text-ink transition-[color,background-color,border-color,box-shadow,scale] duration-200 ease-smooth hover:border-white/15 hover:bg-white/[0.05] active:scale-[0.97]"
              >
                <ExternalLink className="size-4" aria-hidden />
                {m.settings.github.action}
              </a>
            }
          />
        </Card>
      )}
    </div>
  )
}
