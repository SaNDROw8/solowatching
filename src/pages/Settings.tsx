import { Database, Download, Info, Palette, Upload, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { downloadLibraryBackup, parseLibraryBackup } from '../lib/backup'
import { getStoragePersistence, requestPersistentStorage, type StoragePersistence } from '../lib/storage'
import type { MediaEntry } from '../media'

type PersistenceDisplay = StoragePersistence | 'checking'

const PERSISTENCE_INFO: Record<PersistenceDisplay, { label: string; description: string }> = {
  checking: {
    label: 'Checking…',
    description: 'Checking how this browser stores your library.',
  },
  persistent: {
    label: 'Protected',
    description:
      'Your library is saved permanently in this browser and will not be cleared automatically to free up space.',
  },
  'best-effort': {
    label: 'Best-effort',
    description:
      'Your library is saved and stays after closing the browser, but the browser may clear it if device storage runs low.',
  },
  unsupported: {
    label: 'Not supported',
    description:
      'This browser does not offer persistent storage. Your library is still saved in this browser, but clearing site data will remove it.',
  },
}

const DECLINED_DESCRIPTION =
  'The browser declined persistent storage. Your library is still saved in this browser, but clearing site data or low disk space may remove it.'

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

interface SettingGroupProps {
  title: string
  icon: LucideIcon
  children: ReactNode
}

function SettingGroup({ title, icon: Icon, children }: SettingGroupProps) {
  return (
    <section>
      <h2 className="mb-2 flex items-center gap-2 px-1 font-display text-sm font-semibold text-ink">
        <Icon className="size-4 text-muted" aria-hidden /> {title}
      </h2>
      <Card className="divide-y divide-line overflow-hidden">{children}</Card>
    </section>
  )
}

interface SettingsProps {
  entries: MediaEntry[]
  onRestore: (entries: MediaEntry[]) => Promise<void>
}

type BackupStatus =
  | { state: 'idle' }
  | { state: 'saving' }
  | { state: 'saved'; filename: string }
  | { state: 'importing' }
  | { state: 'imported'; count: number; filename: string }
  | { state: 'error'; message: string }

export function Settings({ entries, onRestore }: SettingsProps) {
  const [persistence, setPersistence] = useState<PersistenceDisplay>('checking')
  const [requesting, setRequesting] = useState(false)
  const [declined, setDeclined] = useState(false)
  const [backup, setBackup] = useState<BackupStatus>({ state: 'idle' })
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let cancelled = false
    void getStoragePersistence().then((state) => {
      if (!cancelled) setPersistence(state)
    })
    return () => {
      cancelled = true
    }
  }, [])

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
        message: error instanceof Error ? error.message : 'The backup could not be created.',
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
      if (restored.length === 0) throw new Error('This backup does not contain any titles.')
      if (entries.length > 0) {
        const current = `${entries.length} ${entries.length === 1 ? 'title' : 'titles'}`
        const incoming = `${restored.length} ${restored.length === 1 ? 'title' : 'titles'}`
        const confirmed = window.confirm(
          `Replace your current library (${current}) with ${incoming} from "${file.name}"?`,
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
        message: error instanceof Error ? error.message : 'The backup could not be imported.',
      })
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const backupBusy = backup.state === 'saving' || backup.state === 'importing'

  const persistenceInfo = PERSISTENCE_INFO[persistence]
  const persistenceDescription =
    declined && persistence === 'best-effort' ? DECLINED_DESCRIPTION : persistenceInfo.description

  return (
    <div className="max-w-3xl space-y-5">
      <SettingGroup title="Appearance" icon={Palette}>
        <SettingRow label="Theme" description="SoloWatching uses a dark interface." value="Dark" />
        <SettingRow label="Accent color" description="Highlight color used across the app." value="Indigo" />
      </SettingGroup>

      <SettingGroup title="Data & storage" icon={Database}>
        <SettingRow
          label="Storage location"
          description="Titles and posters are saved in this browser, on this device. Closing the browser keeps them."
          value="This browser"
        />
        <SettingRow
          label="Persistent storage"
          description={persistenceDescription}
          value={persistenceInfo.label}
          action={
            persistence === 'best-effort' ? (
              <Button variant="ghost" onClick={protectLibrary} disabled={requesting}>
                {requesting ? 'Requesting…' : 'Protect library'}
              </Button>
            ) : undefined
          }
        />
        <SettingRow
          label="Backup"
          description={
            <>
              Download a JSON backup of your titles, progress, ratings, notes and posters, or import one to restore
              your library.
              {backup.state === 'saved' && (
                <span role="status" className="mt-1 block text-emerald-300">
                  Backup downloaded as {backup.filename}.
                </span>
              )}
              {backup.state === 'imported' && (
                <span role="status" className="mt-1 block text-emerald-300">
                  Imported {backup.count} {backup.count === 1 ? 'title' : 'titles'} from {backup.filename}.
                </span>
              )}
              {backup.state === 'error' && (
                <span role="alert" className="mt-1 block text-rose-300">
                  {backup.message}
                </span>
              )}
            </>
          }
          value={entries.length === 0 ? 'Empty' : `${entries.length} ${entries.length === 1 ? 'title' : 'titles'}`}
          action={
            <>
              <Button
                variant="ghost"
                onClick={saveBackup}
                disabled={entries.length === 0 || backupBusy}
                title={entries.length === 0 ? 'Add titles to your library before downloading a backup.' : undefined}
              >
                <Download className="size-4" aria-hidden />
                {backup.state === 'saving' ? 'Preparing…' : 'Download backup'}
              </Button>
              <Button variant="ghost" onClick={chooseBackupFile} disabled={backupBusy}>
                <Upload className="size-4" aria-hidden />
                {backup.state === 'importing' ? 'Importing…' : 'Import backup'}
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
      </SettingGroup>

      <SettingGroup title="About" icon={Info}>
        <SettingRow label="Version" description="SoloWatching personal media tracker." value="0.1.0" />
        <SettingRow label="Account" description="No sign-up needed — SoloWatching is just for you." value="Not required" />
      </SettingGroup>
    </div>
  )
}
