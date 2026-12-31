import type { MediaType } from '../media'
import type { PosterQuality } from './posterQuality'
import { SHIKIMORI_BASE, toShikimoriImageUrl } from './shikimori'

/**
 * Looks up a poster for a title using free, keyless sources. The image is
 * downloaded as a Blob so it is stored in IndexedDB like a locally picked file.
 */
export type PosterSource = 'shikimori' | 'myanimelist' | 'tvmaze' | 'wikipedia'

export const POSTER_SOURCE_LABELS: Record<PosterSource, string> = {
  shikimori: 'Shikimori',
  myanimelist: 'MyAnimeList',
  tvmaze: 'TVMaze',
  wikipedia: 'Wikipedia',
}

export type PosterLookupResult =
  | { status: 'found'; blob: Blob; source: PosterSource }
  | { status: 'empty' }
  | { status: 'error' }

const MAX_POSTER_BYTES = 10 * 1024 * 1024
const REQUEST_TIMEOUT_MS = 5000
const CYRILLIC = /[\u0400-\u04FF]/

interface Candidate {
  source: PosterSource
  imageUrl: string
}

type SearchFn = (query: string, signal: AbortSignal, quality: PosterQuality) => Promise<Candidate[]>

function abortError() {
  return new DOMException('The operation was aborted.', 'AbortError')
}

/** Runs an operation with a timeout, while still honouring the caller's abort signal. */
async function withTimeout<T>(parent: AbortSignal, action: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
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

async function fetchJson<T>(url: string, parent: AbortSignal): Promise<T> {
  return withTimeout(parent, async (signal) => {
    const response = await fetch(url, { signal, headers: { Accept: 'application/json' } })
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
    return (await response.json()) as T
  })
}

async function fetchPosterBlob(url: string, parent: AbortSignal): Promise<Blob | null> {
  try {
    return await withTimeout(parent, async (signal) => {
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

function absoluteUrl(url: string | undefined, base: string): string | undefined {
  if (!url) return undefined
  try {
    const parsed = new URL(url, base)
    return parsed.protocol === 'https:' ? parsed.href : undefined
  } catch {
    return undefined
  }
}

interface ShikimoriAnime {
  name?: string
  image?: { original?: string; preview?: string }
}

const searchShikimori: SearchFn = async (query, signal, quality) => {
  const url = `${SHIKIMORI_BASE}/api/animes?search=${encodeURIComponent(query)}&limit=5`
  const data = await fetchJson<ShikimoriAnime[]>(url, signal)
  if (!Array.isArray(data)) return []
  const candidates: Candidate[] = []
  for (const anime of data) {
    const variants =
      quality === 'hd'
        ? [anime.image?.original, anime.image?.preview]
        : [anime.image?.preview, anime.image?.original]
    const seen = new Set<string>()
    for (const variant of variants) {
      const imageUrl = toShikimoriImageUrl(variant)
      if (!imageUrl || seen.has(imageUrl)) continue
      seen.add(imageUrl)
      candidates.push({ source: 'shikimori', imageUrl })
    }
  }
  return candidates
}

interface JikanResponse {
  data?: Array<{
    images?: {
      webp?: { large_image_url?: string; image_url?: string }
      jpg?: { large_image_url?: string; image_url?: string }
    }
  }>
}

const searchJikan: SearchFn = async (query, signal) => {
  const url = `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=5&sfw=true`
  const data = await fetchJson<JikanResponse>(url, signal)
  const list = Array.isArray(data.data) ? data.data : []
  const candidates: Candidate[] = []
  for (const anime of list) {
    const raw =
      anime.images?.webp?.large_image_url ??
      anime.images?.webp?.image_url ??
      anime.images?.jpg?.large_image_url ??
      anime.images?.jpg?.image_url
    const imageUrl = absoluteUrl(raw, 'https://cdn.myanimelist.net')
    if (imageUrl) candidates.push({ source: 'myanimelist', imageUrl })
  }
  return candidates
}

interface TvmazeShow {
  name?: string
  image?: { medium?: string; original?: string } | null
}

const searchTvmaze: SearchFn = async (query, signal) => {
  const url = `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`
  const data = await fetchJson<Array<{ score?: number; show?: TvmazeShow }>>(url, signal)
  if (!Array.isArray(data)) return []
  const sorted = [...data].sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
  const candidates: Candidate[] = []
  for (const item of sorted) {
    const raw = item.show?.image?.original ?? item.show?.image?.medium
    const imageUrl = absoluteUrl(raw, 'https://static.tvmaze.com')
    if (imageUrl) candidates.push({ source: 'tvmaze', imageUrl })
  }
  return candidates
}

interface WikiSearchResponse {
  query?: {
    pages?: Record<string, { title?: string; index?: number }>
  }
}

interface WikiParseResponse {
  parse?: { text?: { '*': string } }
}

type WikiMediaType = 'movie' | 'series' | 'anime'

const WIKI_MARKERS: Record<WikiMediaType, RegExp> = {
  movie: /(directed by|written by|screenplay|running time|режисс[её]р|сценарист|длительность|в главных ролях)/i,
  series: /(no\. of (episodes|seasons)|original release|original network|created by|количество (сезонов|серий)|телеканал|создател|премьера)/i,
  anime:
    /(аниме|манга|студи[яи]|телесет|режисс[её]р|количество (серий|томов|глав)|серии|тома|главы|original (run|network)|studio|episodes|volumes|manga|anime)/i,
}

function wikiQueries(type: WikiMediaType, lang: 'ru' | 'en', query: string): string[] {
  const keyword =
    type === 'movie'
      ? lang === 'ru'
        ? 'фильм'
        : 'film'
      : type === 'series'
        ? lang === 'ru'
          ? 'сериал'
          : 'TV series'
        : lang === 'ru'
          ? 'аниме'
          : 'anime'
  // For anime, the plain title is usually the best match; for films/series the keyword
  // helps avoid ambiguous pages such as disambiguation or soundtrack articles.
  return type === 'anime' ? [query, `${query} ${keyword}`] : [`${query} ${keyword}`, query]
}

/** Width requested for Wikipedia posters in HD mode; the original is kept when smaller or unscaled. */
const WIKIPEDIA_HD_WIDTH = 960

function wikipediaImageUrl(src: string | undefined, base: string, quality: PosterQuality): string | undefined {
  const url = absoluteUrl(src, base)
  if (!url || quality !== 'hd') return url
  try {
    const parsed = new URL(url)
    if (parsed.pathname.includes('/thumb/')) {
      parsed.pathname = parsed.pathname.replace(/\/\d+px-([^/]+)$/, `/${WIKIPEDIA_HD_WIDTH}px-$1`)
      parsed.search = ''
    }
    return parsed.href
  } catch {
    return url
  }
}

async function searchWikipediaLang(
  lang: 'ru' | 'en',
  type: WikiMediaType,
  query: string,
  quality: PosterQuality,
  signal: AbortSignal,
): Promise<Candidate[]> {
  const triedPages = new Set<string>()
  let lastError: unknown
  let gotResponse = false

  for (const searchQuery of wikiQueries(type, lang, query)) {
    if (signal.aborted) throw abortError()
    let searchData: WikiSearchResponse
    try {
      const searchParams = new URLSearchParams({
        action: 'query',
        format: 'json',
        origin: '*',
        generator: 'search',
        gsrsearch: searchQuery,
        gsrlimit: '4',
        gsrnamespace: '0',
      })
      searchData = await fetchJson<WikiSearchResponse>(
        `https://${lang}.wikipedia.org/w/api.php?${searchParams.toString()}`,
        signal,
      )
      gotResponse = true
    } catch (error) {
      if (signal.aborted) throw error
      lastError = error
      continue
    }

    const pages = Object.values(searchData.query?.pages ?? {})
    pages.sort((a, b) => (a.index ?? Number.MAX_SAFE_INTEGER) - (b.index ?? Number.MAX_SAFE_INTEGER))

    for (const page of pages) {
      if (!page.title || triedPages.has(page.title)) continue
      triedPages.add(page.title)
      if (signal.aborted) throw abortError()
      const parseParams = new URLSearchParams({
        action: 'parse',
        format: 'json',
        origin: '*',
        page: page.title,
        prop: 'text',
        section: '0',
        disableeditsection: '1',
        disabletoc: '1',
      })
      let parsed: WikiParseResponse
      try {
        parsed = await fetchJson<WikiParseResponse>(
          `https://${lang}.wikipedia.org/w/api.php?${parseParams.toString()}`,
          signal,
        )
      } catch (error) {
        if (signal.aborted) throw error
        lastError = error
        continue
      }
      const html = parsed.parse?.text?.['*']
      if (!html) continue

      const doc = new DOMParser().parseFromString(html, 'text/html')
      const infobox = doc.querySelector('table.infobox') ?? doc.querySelector('.infobox')
      if (!infobox || infobox.classList.contains('sisterproject')) continue
      // Avoid picking a random page (e.g. a song or a person) that happens to have an infobox image.
      if (!WIKI_MARKERS[type].test(infobox.textContent ?? '')) continue
      const image = infobox.querySelector('img')
      const imageUrl = wikipediaImageUrl(
        image?.getAttribute('src') ?? undefined,
        `https://${lang}.wikipedia.org`,
        quality,
      )
      if (imageUrl) return [{ source: 'wikipedia', imageUrl }]
    }
  }

  if (!gotResponse && lastError) throw lastError
  return []
}

function searchWikipedia(type: WikiMediaType): SearchFn {
  return async (query, signal, quality) => {
    const languages: Array<'ru' | 'en'> = CYRILLIC.test(query) ? ['ru', 'en'] : ['en', 'ru']
    let lastError: unknown
    let gotResponse = false
    for (const lang of languages) {
      if (signal.aborted) throw abortError()
      try {
        const candidates = await searchWikipediaLang(lang, type, query, quality, signal)
        gotResponse = true
        if (candidates.length > 0) return candidates
      } catch (error) {
        if (signal.aborted) throw error
        lastError = error
      }
    }
    if (!gotResponse && lastError) throw lastError
    return []
  }
}

const PROVIDERS: Record<MediaType, SearchFn[]> = {
  // Wikipedia is a fast, reliable fallback when Shikimori blocks browser requests or Jikan is unreachable.
  anime: [searchShikimori, searchWikipedia('anime'), searchJikan],
  series: [searchTvmaze, searchWikipedia('series')],
  movie: [searchWikipedia('movie')],
}

export async function findPoster(
  type: MediaType,
  query: string,
  signal: AbortSignal,
  quality: PosterQuality = 'standard',
): Promise<PosterLookupResult> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return { status: 'empty' }

  let hadError = false
  for (const search of PROVIDERS[type]) {
    if (signal.aborted) throw abortError()
    try {
      const candidates = await search(trimmed, signal, quality)
      for (const candidate of candidates) {
        if (signal.aborted) throw abortError()
        const blob = await fetchPosterBlob(candidate.imageUrl, signal)
        if (blob) return { status: 'found', blob, source: candidate.source }
        hadError = true
      }
    } catch (error) {
      if (signal.aborted) throw error
      hadError = true
    }
  }
  return hadError ? { status: 'error' } : { status: 'empty' }
}
