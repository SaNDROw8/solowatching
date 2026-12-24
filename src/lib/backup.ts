import type { MediaEntry, MediaStatus, MediaType } from '../media'
import { MEDIA_STATUS_IDS, MEDIA_TYPE_IDS } from '../media'

export const BACKUP_APP = 'SoloWatching'
export const BACKUP_VERSION = 1

export type BackupErrorCode =
  | 'invalidJson'
  | 'notBackup'
  | 'unsupportedVersion'
  | 'invalidEntry'
  | 'invalidPoster'
  | 'unreadablePoster'

/** A backup problem with a stable code so the UI can show it in the current language. */
export class BackupError extends Error {
  readonly code: BackupErrorCode
  /** 1-based index of the invalid entry, when applicable */
  readonly entry?: number

  constructor(code: BackupErrorCode, entry?: number) {
    super(code)
    this.name = 'BackupError'
    this.code = code
    this.entry = entry
  }
}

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
      else reject(new BackupError('unreadablePoster'))
    }
    reader.onerror = () => reject(new BackupError('unreadablePoster'))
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function dataUrlToBlob(dataUrl: string): Blob {
  const match = /^data:([^;,]*)(;base64)?,(.*)$/s.exec(dataUrl)
  if (!match || !match[2]) throw new BackupError('invalidPoster')
  const mime = match[1] || 'application/octet-stream'
  let binary: string
  try {
    binary = atob(match[3].replace(/\s+/g, ''))
  } catch {
    throw new BackupError('invalidPoster')
  }
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return new Blob([bytes], { type: mime })
}

function parseEntry(value: unknown, index: number): MediaEntry {
  const fail = (): never => {
    throw new BackupError('invalidEntry', index + 1)
  }
  if (!isRecord(value)) return fail()

  const { id, type, title, status, favorite, createdAt, updatedAt } = value
  if (typeof id !== 'string' || id.trim() === '') return fail()
  if (typeof type !== 'string' || !MEDIA_TYPE_IDS.includes(type as MediaType)) return fail()
  if (typeof title !== 'string' || title.trim() === '') return fail()
  if (typeof status !== 'string' || !MEDIA_STATUS_IDS.includes(status as MediaStatus)) return fail()
  if (typeof favorite !== 'boolean') return fail()
  if (typeof createdAt !== 'number' || !Number.isFinite(createdAt)) return fail()
  if (typeof updatedAt !== 'number' || !Number.isFinite(updatedAt)) return fail()

  const entry: MediaEntry = {
    id,
    type: type as MediaType,
    title,
    status: status as MediaStatus,
    favorite,
    createdAt,
    updatedAt,
  }

  const { year, episodesWatched, totalEpisodes, rating, notes, poster } = value
  if (year !== undefined) {
    if (typeof year !== 'number' || !Number.isInteger(year)) return fail()
    entry.year = year
  }
  if (episodesWatched !== undefined) {
    if (typeof episodesWatched !== 'number' || !Number.isInteger(episodesWatched) || episodesWatched < 0) {
      return fail()
    }
    entry.episodesWatched = episodesWatched
  }
  if (totalEpisodes !== undefined) {
    if (typeof totalEpisodes !== 'number' || !Number.isInteger(totalEpisodes) || totalEpisodes < 0) {
      return fail()
    }
    entry.totalEpisodes = totalEpisodes
  }
  if (rating !== undefined) {
    if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 10) return fail()
    entry.rating = rating
  }
  if (notes !== undefined) {
    if (typeof notes !== 'string') return fail()
    entry.notes = notes
  }
  if (poster !== undefined) {
    if (typeof poster !== 'string') return fail()
    entry.poster = dataUrlToBlob(poster)
  }

  return entry
}

/** Parses and validates a backup file, converting embedded posters back to Blobs. */
export function parseLibraryBackup(text: string): MediaEntry[] {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new BackupError('invalidJson')
  }
  if (!isRecord(data) || data.app !== BACKUP_APP) {
    throw new BackupError('notBackup')
  }
  if (data.version !== BACKUP_VERSION) {
    throw new BackupError('unsupportedVersion')
  }
  if (!Array.isArray(data.entries)) {
    throw new BackupError('notBackup')
  }
  return data.entries.map(parseEntry)
}
