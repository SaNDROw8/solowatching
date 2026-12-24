import { Database, Download, Info, Palette, Upload, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { LanguageSwitch } from '../components/ui/LanguageSwitch'
import { useI18n } from '../i18n'
import { BackupError, downloadLibraryBackup, parseLibraryBackup } from '../lib/backup'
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
  const { m } = useI18n()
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

  const backupBusy = backup.state === 'saving' || backup.state === 'importing'

  const persistenceInfo = m.settings.persistentStorage.states[persistence]
  const persistenceDescription =
    declined && persistence === 'best-effort' ? m.settings.persistentStorage.declined : persistenceInfo.description

  return (
    <div className="max-w-3xl space-y-5">
      <SettingGroup title={m.settings.appearance} icon={Palette}>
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
          label={m.settings.accent.label}
          description={m.settings.accent.description}
          value={m.settings.accent.value}
        />
      </SettingGroup>

      <SettingGroup title={m.settings.dataAndStorage} icon={Database}>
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
      </SettingGroup>

      <SettingGroup title={m.settings.about} icon={Info}>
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
      </SettingGroup>
    </div>
  )
}
