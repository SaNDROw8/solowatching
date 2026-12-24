import type { MediaEntry } from '../media'

export const BACKUP_APP = 'SoloWatching'
export const BACKUP_VERSION = 1

/** An entry whose poster is embedded as a data URL so the backup is one self-contained file. */
export interface BackupEntry extends Omit<MediaEntry, 'poster'> {
  poster?: string
}

export interface LibraryBackup {
  app: typeof BACKUP_APP
  version: number
  exportedAt: string
  entries: BackupEntry[]
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Could not read the poster image.'))
    }
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the poster image.'))
    reader.readAsDataURL(blob)
  })
}

/** Builds a JSON-safe snapshot of the library, including posters as data URLs. */
export async function createLibraryBackup(entries: MediaEntry[]): Promise<LibraryBackup> {
  const backupEntries = await Promise.all(
    entries.map(async (entry): Promise<BackupEntry> => {
      const { poster, ...rest } = entry
      return poster ? { ...rest, poster: await blobToDataUrl(poster) } : rest
    }),
  )
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    entries: backupEntries,
  }
}

export function backupFileName(date = new Date()): string {
  const yyyy = date.getFullYear()
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  return `solowatching-backup-${yyyy}-${mm}-${dd}.json`
}

/** Creates and downloads the backup file; resolves with the suggested file name. */
export async function downloadLibraryBackup(entries: MediaEntry[]): Promise<string> {
  const backup = await createLibraryBackup(entries)
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const filename = backupFileName()

  try {
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    link.remove()
  } finally {
    // Give the browser a moment to start the download before releasing the URL.
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return filename
}
