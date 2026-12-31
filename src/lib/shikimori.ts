/** Current Shikimori host used for public API requests. */
export const SHIKIMORI_BASE = 'https://shikimori.io'

/** Image CDN that serves the same Shikimori poster paths over a reliable CORS-enabled host. */
export const SHIKIMORI_CDN_BASE = 'https://img.shikiimg.com'

/** Stable ID prefix for anime imported from Shikimori. */
export const SHIKIMORI_ENTRY_PREFIX = 'shikimori-anime-'

const SHIKIMORI_IMAGE_HOST = /(^|\.)(?:shikimori\.(?:io|one|me)|shikiimg\.com)$/i

/** Rewrites Shikimori poster URLs to the image CDN so posters load even when the main site is slow. */
export function toShikimoriImageUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value) return undefined
  try {
    const parsed = new URL(value, SHIKIMORI_BASE)
    if (parsed.protocol !== 'https:' || !SHIKIMORI_IMAGE_HOST.test(parsed.hostname)) return undefined
    if (parsed.hostname === 'img.shikiimg.com') return parsed.href
    return `${SHIKIMORI_CDN_BASE}${parsed.pathname}${parsed.search}`
  } catch {
    return undefined
  }
}

/** Preview poster URL for a Shikimori anime ID (filenames in the CDN match the anime ID). */
export function shikimoriPreviewUrl(animeId: number): string {
  return `${SHIKIMORI_CDN_BASE}/system/animes/preview/${animeId}.jpg`
}

/** Original, higher-resolution poster URL for a Shikimori anime ID. */
export function shikimoriOriginalUrl(animeId: number): string {
  return `${SHIKIMORI_CDN_BASE}/system/animes/original/${animeId}.jpg`
}

/** Extracts the Shikimori anime ID from an imported library entry ID. */
export function shikimoriAnimeIdFromEntry(id: string): number | undefined {
  if (!id.startsWith(SHIKIMORI_ENTRY_PREFIX)) return undefined
  const raw = id.slice(SHIKIMORI_ENTRY_PREFIX.length)
  if (!/^\d+$/.test(raw)) return undefined
  const value = Number(raw)
  return Number.isSafeInteger(value) && value > 0 ? value : undefined
}
