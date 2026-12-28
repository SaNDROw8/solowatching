import { Film, Sparkles, Tv, type LucideIcon } from 'lucide-react'

export type MediaType = 'movie' | 'series' | 'anime'
export type MediaStatus = 'planned' | 'watching' | 'completed' | 'on-hold' | 'dropped'

/** A title the user tracks, entered by hand or imported from Shikimori. */
export interface MediaEntry {
  id: string
  type: MediaType
  title: string
  status: MediaStatus
  year?: number
  /** Episodes watched (TV series and anime only) */
  episodesWatched?: number
  /** Total number of episodes (TV series and anime only) */
  totalEpisodes?: number
  /** Personal rating, 1–10 */
  rating?: number
  notes?: string
  favorite: boolean
  /** Poster image stored as a Blob (picked locally, looked up, or downloaded) */
  poster?: Blob
  createdAt: number
  updatedAt: number
}

interface MediaTypeInfo {
  icon: LucideIcon
}

export const MEDIA_TYPES: Record<MediaType, MediaTypeInfo> = {
  movie: { icon: Film },
  series: { icon: Tv },
  anime: { icon: Sparkles },
}

export const MEDIA_TYPE_IDS = Object.keys(MEDIA_TYPES) as MediaType[]

interface MediaStatusInfo {
  /** Tailwind class for the colored dot in the subtle status label */
  dot: string
}

export const MEDIA_STATUSES: Record<MediaStatus, MediaStatusInfo> = {
  planned: { dot: 'bg-sky-300' },
  watching: { dot: 'bg-primary' },
  completed: { dot: 'bg-emerald-300' },
  'on-hold': { dot: 'bg-amber-300' },
  dropped: { dot: 'bg-rose-300' },
}

export const MEDIA_STATUS_IDS = Object.keys(MEDIA_STATUSES) as MediaStatus[]

/** Series and anime track episode progress; movies don't. */
export function hasEpisodes(type: MediaType): boolean {
  return type !== 'movie'
}

/** "Ep 4 / 12", "Ep 4", or undefined when nothing is recorded */
export function formatProgress(entry: MediaEntry, episodePrefix = 'Ep'): string | undefined {
  if (!hasEpisodes(entry.type)) return undefined
  const { episodesWatched, totalEpisodes } = entry
  if (episodesWatched === undefined && totalEpisodes === undefined) return undefined
  if (totalEpisodes === undefined) return `${episodePrefix} ${episodesWatched}`
  return `${episodePrefix} ${episodesWatched ?? 0} / ${totalEpisodes}`
}

/** Newest first */
export function byNewest(a: MediaEntry, b: MediaEntry): number {
  return b.createdAt - a.createdAt
}
