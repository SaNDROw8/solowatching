import type { MediaEntry, MediaStatus } from '../media'

/**
 * Imports a user's anime list from the public Shikimori API. The request is
 * made directly from the browser (the API sends CORS headers), and posters are
 * downloaded as Blobs so the library stays local.
 */
export const SHIKIMORI_BASE = 'https://shikimori.io'
const SHIKIMORI_API = `${SHIKIMORI_BASE}/api`
const PAGE_LIMIT = 5000
const MAX_PAGES = 20
const REQUEST_TIMEOUT_MS = 15000
const POSTER_TIMEOUT_MS = 6000
const POSTER_BUDGET_MS = 30000
const POSTER_CONCURRENCY = 4
const MAX_POSTER_BYTES = 10 * 1024 * 1024
const MAX_TITLE_LENGTH = 200
const MAX_YEAR_OFFSET = 10
const PROFILE_ID_PREFIX = 'shikimori-anime-'

export type ShikimoriImportErrorCode =
  | 'invalidProfile'
  | 'notFound'
  | 'empty'
  | 'network'
  | 'invalidResponse'

/** A Shikimori import problem with a stable code so the UI can show it in the current language. */
export class ShikimoriImportError extends Error {
  readonly code: ShikimoriImportErrorCode

  constructor(code: ShikimoriImportErrorCode) {
    super(code)
    this.name = 'ShikimoriImportError'
    this.code = code
  }
}

export interface ShikimoriImportProgress {
  phase: 'list' | 'posters'
  done?: number
  total?: number
}

export interface ShikimoriImportResult {
  /** Entries to write to IndexedDB (new and updated imported anime). */
  upserts: MediaEntry[]
  added: number
  updated: number
  skipped: number
}

export interface ShikimoriImportOptions {
  signal: AbortSignal
  onProgress?: (progress: ShikimoriImportProgress) => void
}

interface ShikimoriItem {
  entry: MediaEntry
  aliases: string[]
  posterUrl?: string
}

const STATUS_MAP: Record<string, MediaStatus> = {
  planned: 'planned',
  watching: 'watching',
  rewatching: 'watching',
  completed: 'completed',
  on_hold: 'on-hold',
  dropped: 'dropped',
}

const RESERVED_PATHS = new Set([
  'about',
  'anime',
  'animes',
  'api',
  'calendar',
  'character',
  'characters',
  'club',
  'clubs',
  'forum',
  'help',
  'list',
  'login',
  'manga',
  'mangas',
  'messages',
  'my',
  'notifications',
  'oauth',
  'people',
  'person',
  'privacy',
  'profile',
  'ranobe',
  'registration',
  'search',
  'settings',
  'signup',
  'terms',
  'user',
  'users',
])

const NICKNAME_PATTERN = /^[\p{L}\p{N}_.-]{1,64}$/u

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function abortError() {
  return new DOMException('The operation was aborted.', 'AbortError')
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(abortError())
      return
    }
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = () => {
      window.clearTimeout(timer)
      reject(abortError())
    }
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

/** Runs an operation with a timeout, while still honouring the caller's abort signal. */
async function withTimeout<T>(
  parent: AbortSignal,
  timeoutMs: number,
  action: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  const abort = () => controller.abort()
  if (parent.aborted) controller.abort()
  else parent.addEventListener('abort', abort, { once: true })
  try {
    return await action(controller.signal)
  } finally {
    window.clearTimeout(timer)
    parent.removeEventListener('abort', abort)
  }
}

/**
 * Accepts a Shikimori nickname, an @nickname, or a profile link such as
 * https://shikimori.io/username or https://shikimori.one/username/anime.
 */
export function parseShikimoriProfile(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  let candidate = trimmed
  const looksLikeShikimoriUrl = /^(?:https?:\/\/)?(?:www\.)?shikimori\.(?:io|one|me)(?:[/?#]|$)/i.test(trimmed)
  if (looksLikeShikimoriUrl) {
    let url: URL
    try {
      url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`)
    } catch {
      return null
    }
    if (!/(^|\.)shikimori\.(?:io|one|me)$/i.test(url.hostname)) return null
    const segments = url.pathname
      .split('/')
      .filter(Boolean)
      .map((segment) => {
        try {
          return decodeURIComponent(segment)
        } catch {
          return segment
        }
      })
    if (segments.length === 0) return null
    if ((segments[0] === 'profile' || segments[0] === 'users') && segments[1]) candidate = segments[1]
    else candidate = segments[0]
  } else if (/^https?:\/\//i.test(trimmed) || trimmed.includes('/')) {
    return null
  } else {
    candidate = trimmed.replace(/^@+/, '')
  }

  if (RESERVED_PATHS.has(candidate.toLowerCase())) return null
  return NICKNAME_PATTERN.test(candidate) ? candidate : null
}

async function fetchShikimoriJson(url: string, parent: AbortSignal): Promise<unknown> {
  let lastError: unknown
  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (parent.aborted) throw abortError()
    try {
      return await withTimeout(parent, REQUEST_TIMEOUT_MS, async (signal) => {
        const response = await fetch(url, { signal, headers: { Accept: 'application/json' } })
        if (response.status === 404) throw new ShikimoriImportError('notFound')
        if (!response.ok) throw new Error(`Shikimori request failed with status ${response.status}`)
        try {
          return (await response.json()) as unknown
        } catch {
          throw new ShikimoriImportError('invalidResponse')
        }
      })
    } catch (error) {
      if (parent.aborted) throw abortError()
      if (error instanceof ShikimoriImportError && error.code === 'notFound') throw error
      lastError = error
      if (attempt === 0) await sleep(600, parent)
    }
  }
  if (lastError instanceof ShikimoriImportError) throw lastError
  throw new ShikimoriImportError('network')
}

async function fetchShikimoriRates(nickname: string, signal: AbortSignal): Promise<unknown[]> {
  const rates: unknown[] = []
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    if (signal.aborted) throw abortError()
    const params = new URLSearchParams({ limit: String(PAGE_LIMIT), page: String(page) })
    const url = `${SHIKIMORI_API}/users/${encodeURIComponent(nickname)}/anime_rates?${params.toString()}`
    const data = await fetchShikimoriJson(url, signal)
    if (!Array.isArray(data)) throw new ShikimoriImportError('invalidResponse')
    rates.push(...data)
    if (data.length < PAGE_LIMIT) break
    if (page < MAX_PAGES) await sleep(300, signal)
  }
  return rates
}

function asInteger(value: unknown): number | undefined {
  const number = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN
  return Number.isInteger(number) ? number : undefined
}

function cleanTitle(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const title = value.replace(/\s+/g, ' ').trim()
  if (!title) return undefined
  return title.slice(0, MAX_TITLE_LENGTH)
}

function normalizeTitle(value: string): string {
  return value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
}

function parseYear(value: unknown): number | undefined {
  if (typeof value !== 'string') return undefined
  const match = /^(\d{4})/.exec(value.trim())
  if (!match) return undefined
  const year = Number(match[1])
  const maxYear = new Date().getFullYear() + MAX_YEAR_OFFSET
  return year >= 1870 && year <= maxYear ? year : undefined
}

function absoluteImageUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value) return undefined
  try {
    const parsed = new URL(value, SHIKIMORI_BASE)
    if (parsed.protocol !== 'https:') return undefined
    if (!/(^|\.)(shikimori\.(?:io|one|me)|shikiimg\.com)$/i.test(parsed.hostname)) return undefined
    return parsed.href
  } catch {
    return undefined
  }
}

function mapRates(rates: unknown[], now: number): ShikimoriItem[] {
  const items: ShikimoriItem[] = []
  const seenIds = new Set<number>()

  rates.forEach((raw, index) => {
    if (!isRecord(raw)) return
    const anime = raw.anime
    if (!isRecord(anime)) return
    const animeId = asInteger(anime.id)
    if (animeId === undefined || animeId <= 0 || seenIds.has(animeId)) return

    const russian = cleanTitle(anime.russian)
    const name = cleanTitle(anime.name)
    const title = russian ?? name
    if (!title) return

    const status = STATUS_MAP[typeof raw.status === 'string' ? raw.status : ''] ?? 'planned'
    const year = parseYear(anime.aired_on) ?? parseYear(anime.released_on)
    const score = asInteger(raw.score)
    const rating = score !== undefined && score >= 1 && score <= 10 ? score : undefined
    const watched = asInteger(raw.episodes)
    const episodesWatched = watched !== undefined && watched >= 0 && watched <= 100000 ? watched : undefined
    const totalRaw = asInteger(anime.episodes)
    const totalEpisodes =
      totalRaw !== undefined &&
      totalRaw >= 1 &&
      totalRaw <= 100000 &&
      (episodesWatched === undefined || totalRaw >= episodesWatched)
        ? totalRaw
        : undefined

    const image = isRecord(anime.image) ? anime.image : undefined
    const posterUrl =
      absoluteImageUrl(image?.preview) ?? absoluteImageUrl(image?.original) ?? absoluteImageUrl(image?.x96)

    const aliases = [russian, name].flatMap((value) => (value ? [normalizeTitle(value)] : []))
    const entry: MediaEntry = {
      id: `${PROFILE_ID_PREFIX}${animeId}`,
      type: 'anime',
      title,
      status,
      year,
      episodesWatched,
      totalEpisodes,
      rating,
      favorite: false,
      createdAt: now - index,
      updatedAt: now,
    }

    seenIds.add(animeId)
    items.push({ entry, aliases, posterUrl })
  })

  return items
}

async function fetchPosterBlob(url: string, parent: AbortSignal): Promise<Blob | null> {
  try {
    return await withTimeout(parent, POSTER_TIMEOUT_MS, async (signal) => {
      const response = await fetch(url, {
        signal,
        headers: { Accept: 'image/avif,image/webp,image/apng,image/png,image/jpeg,image/*;q=0.8' },
      })
      if (!response.ok) return null
      const contentType = (response.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
      if (!contentType.startsWith('image/') || contentType === 'image/svg+xml') return null
      const blob = await response.blob()
      if (blob.size === 0 || blob.size > MAX_POSTER_BYTES) return null
      return blob.type.startsWith('image/') ? blob : new Blob([blob], { type: contentType })
    })
  } catch (error) {
    if (parent.aborted) throw error
    return null
  }
}

interface PosterTarget {
  id: string
  url: string
}

async function fetchPosters(
  targets: PosterTarget[],
  signal: AbortSignal,
  onProgress?: (done: number, total: number) => void,
): Promise<Map<string, Blob>> {
  const posters = new Map<string, Blob>()
  if (targets.length === 0) return posters

  const startedAt = Date.now()
  let next = 0
  let done = 0
  let successes = 0
  let failures = 0
  let stopped = false

  const worker = async () => {
    while (!stopped && !signal.aborted) {
      const index = next
      next += 1
      if (index >= targets.length) return
      if (Date.now() - startedAt > POSTER_BUDGET_MS) {
        stopped = true
        return
      }
      const target = targets[index]
      const blob = await fetchPosterBlob(target.url, signal)
      if (blob) {
        posters.set(target.id, blob)
        successes += 1
        failures = 0
      } else {
        failures += 1
        // If the image host is unreachable or blocked, don't keep retrying for every title.
        if (successes === 0 && failures >= 6) stopped = true
      }
      done += 1
      onProgress?.(done, targets.length)
    }
  }

  const workerCount = Math.min(POSTER_CONCURRENCY, targets.length)
  await Promise.all(Array.from({ length: workerCount }, () => worker()))
  if (signal.aborted) throw abortError()
  return posters
}

/**
 * Fetches a user's Shikimori anime list and merges it with the current library.
 * New anime are added, entries imported earlier from Shikimori are updated while
 * keeping favorite, notes, poster and creation date, and manually added anime
 * with the same title are left untouched.
 */
export async function importFromShikimori(
  input: string,
  existing: MediaEntry[],
  options: ShikimoriImportOptions,
): Promise<ShikimoriImportResult> {
  const nickname = parseShikimoriProfile(input)
  if (!nickname) throw new ShikimoriImportError('invalidProfile')
  if (options.signal.aborted) throw abortError()

  options.onProgress?.({ phase: 'list' })
  const rates = await fetchShikimoriRates(nickname, options.signal)
  if (rates.length === 0) throw new ShikimoriImportError('empty')

  const now = Date.now()
  const items = mapRates(rates, now)
  if (items.length === 0) throw new ShikimoriImportError('empty')

  const existingById = new Map(existing.map((entry) => [entry.id, entry]))
  const manualTitles = new Set<string>()
  for (const entry of existing) {
    if (entry.type !== 'anime' || entry.id.startsWith(PROFILE_ID_PREFIX)) continue
    manualTitles.add(normalizeTitle(entry.title))
  }

  const plans = items.map((item) => {
    const existingEntry = existingById.get(item.entry.id)
    if (existingEntry) return { item, existingEntry, skipped: false }
    const duplicate = item.aliases.some((alias) => manualTitles.has(alias))
    return { item, existingEntry: undefined, skipped: duplicate }
  })

  const posterTargets = plans
    .filter((plan) => !plan.skipped && !plan.existingEntry?.poster && plan.item.posterUrl)
    .map((plan) => ({ id: plan.item.entry.id, url: plan.item.posterUrl as string }))

  if (posterTargets.length > 0) {
    options.onProgress?.({ phase: 'posters', done: 0, total: posterTargets.length })
  }
  const posters = await fetchPosters(posterTargets, options.signal, (done, total) => {
    options.onProgress?.({ phase: 'posters', done, total })
  })

  let added = 0
  let updated = 0
  let skipped = 0
  const upserts: MediaEntry[] = []

  for (const plan of plans) {
    if (plan.skipped) {
      skipped += 1
      continue
    }
    const poster = posters.get(plan.item.entry.id)
    if (plan.existingEntry) {
      upserts.push({
        ...plan.item.entry,
        createdAt: plan.existingEntry.createdAt,
        updatedAt: now,
        favorite: plan.existingEntry.favorite,
        notes: plan.existingEntry.notes,
        poster: plan.existingEntry.poster ?? poster,
      })
      updated += 1
    } else {
      upserts.push({ ...plan.item.entry, poster })
      added += 1
    }
  }

  return { upserts, added, updated, skipped }
}
