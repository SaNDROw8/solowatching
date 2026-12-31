import type { MediaEntry } from '../media'
import { fetchImageBlob } from './posterFetch'
import { readPosterQuality, type PosterQuality } from './posterQuality'
import { findPoster } from './posterSearch'
import { shikimoriAnimeIdFromEntry, shikimoriOriginalUrl, shikimoriPreviewUrl } from './shikimori'

const CONCURRENCY = 4
const BATCH_SIZE = 12
const POSTER_TIMEOUT_MS = 8000

export interface PosterBackfillProgress {
  done: number
  total: number
  found: number
  failed: number
}

export interface PosterBackfillResult {
  total: number
  found: number
  failed: number
  updated: MediaEntry[]
}

export interface PosterBackfillOptions {
  signal: AbortSignal
  quality?: PosterQuality
  onProgress?: (progress: PosterBackfillProgress) => void
  /** Called periodically with newly loaded posters so progress is saved as it goes. */
  onUpdate?: (entries: MediaEntry[]) => Promise<void> | void
}

function abortError() {
  return new DOMException('The operation was aborted.', 'AbortError')
}

async function resolvePoster(entry: MediaEntry, signal: AbortSignal, quality: PosterQuality): Promise<Blob | null> {
  const animeId = entry.type === 'anime' ? shikimoriAnimeIdFromEntry(entry.id) : undefined
  if (animeId !== undefined) {
    if (quality === 'hd') {
      const original = await fetchImageBlob(shikimoriOriginalUrl(animeId), signal, POSTER_TIMEOUT_MS)
      if (original) return original
    }
    const direct = await fetchImageBlob(shikimoriPreviewUrl(animeId), signal, POSTER_TIMEOUT_MS)
    if (direct) return direct
  }
  if (entry.title.trim().length < 2) return null
  try {
    const result = await findPoster(entry.type, entry.title, signal, quality)
    return result.status === 'found' ? result.blob : null
  } catch (error) {
    if (signal.aborted) throw error
    return null
  }
}

/**
 * Loads posters for library entries that don't have one. Imported Shikimori anime
 * use their Shikimori CDN preview directly; everything else goes through the
 * regular poster lookup. Network failures for individual titles are skipped.
 */
export async function loadMissingPosters(
  entries: MediaEntry[],
  options: PosterBackfillOptions,
): Promise<PosterBackfillResult> {
  const missing = entries.filter((entry) => !entry.poster)
  const quality = options.quality ?? readPosterQuality()
  const total = missing.length
  const updated: MediaEntry[] = []
  let done = 0
  let found = 0
  let failed = 0

  options.onProgress?.({ done, total, found, failed })

  for (let start = 0; start < missing.length; start += BATCH_SIZE) {
    if (options.signal.aborted) throw abortError()
    const batch = missing.slice(start, start + BATCH_SIZE)
    const batchUpdated: MediaEntry[] = []
    let next = 0

    const worker = async () => {
      while (!options.signal.aborted) {
        const index = next
        next += 1
        if (index >= batch.length) return
        const entry = batch[index]
        const blob = await resolvePoster(entry, options.signal, quality)
        if (options.signal.aborted) throw abortError()
        done += 1
        if (blob) {
          found += 1
          const nextEntry: MediaEntry = { ...entry, poster: blob, updatedAt: Date.now() }
          updated.push(nextEntry)
          batchUpdated.push(nextEntry)
        } else {
          failed += 1
        }
        options.onProgress?.({ done, total, found, failed })
      }
    }

    const workerCount = Math.min(CONCURRENCY, batch.length)
    await Promise.all(Array.from({ length: workerCount }, () => worker()))
    if (options.signal.aborted) throw abortError()
    if (batchUpdated.length > 0) await options.onUpdate?.(batchUpdated)
  }

  return { total, found, failed, updated }
}
