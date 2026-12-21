import { Film, Sparkles, Tv, type LucideIcon } from 'lucide-react'

export type MediaType = 'movie' | 'series' | 'anime'
export type MediaStatus = 'planned' | 'watching' | 'completed' | 'on-hold' | 'dropped'

/** A title the user tracks. Every field is entered by hand. */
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
  /** Image picked from the user's own computer */
  poster?: Blob
  createdAt: number
  updatedAt: number
}

export interface MediaTypeInfo {
  label: string
  icon: LucideIcon
}

export const MEDIA_TYPES: Record<MediaType, MediaTypeInfo> = {
  movie: { label: 'Movie', icon: Film },
  series: { label: 'TV Series', icon: Tv },
  anime: { label: 'Anime', icon: Sparkles },
}

export const MEDIA_TYPE_IDS = Object.keys(MEDIA_TYPES) as MediaType[]

export interface MediaStatusInfo {
  label: string
  /** Tailwind classes for the status badge */
  badge: string
}

export const MEDIA_STATUSES: Record<MediaStatus, MediaStatusInfo> = {
  planned: { label: 'Planned', badge: 'border-sky-400/30 bg-sky-400/15 text-sky-300' },
  watching: { label: 'Watching', badge: 'border-primary/35 bg-primary/20 text-primary' },
  completed: { label: 'Completed', badge: 'border-emerald-400/30 bg-emerald-400/15 text-emerald-300' },
  'on-hold': { label: 'On Hold', badge: 'border-amber-400/30 bg-amber-400/15 text-amber-300' },
  dropped: { label: 'Dropped', badge: 'border-rose-400/30 bg-rose-400/15 text-rose-300' },
}

export const MEDIA_STATUS_IDS = Object.keys(MEDIA_STATUSES) as MediaStatus[]

/** Series and anime track episode progress; movies don't. */
export function hasEpisodes(type: MediaType): boolean {
  return type !== 'movie'
}

/** "Ep 4 / 12", "Ep 4", or undefined when nothing is recorded */
export function formatProgress(entry: MediaEntry): string | undefined {
  if (!hasEpisodes(entry.type)) return undefined
  const { episodesWatched, totalEpisodes } = entry
  if (episodesWatched === undefined && totalEpisodes === undefined) return undefined
  if (totalEpisodes === undefined) return `Ep ${episodesWatched}`
  return `Ep ${episodesWatched ?? 0} / ${totalEpisodes}`
}

/** Newest first */
export function byNewest(a: MediaEntry, b: MediaEntry): number {
  return b.createdAt - a.createdAt
}
