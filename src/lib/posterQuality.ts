export type PosterQuality = 'standard' | 'hd'

const STORAGE_KEY = 'solowatching:poster-quality'

let fallbackQuality: PosterQuality = 'standard'

/** Reads the saved poster quality preference. Defaults to standard for existing behaviour. */
export function readPosterQuality(): PosterQuality {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'hd' ? 'hd' : 'standard'
  } catch {
    return fallbackQuality
  }
}

/** Persists the poster quality preference used for new poster downloads. */
export function writePosterQuality(quality: PosterQuality): void {
  fallbackQuality = quality
  try {
    window.localStorage.setItem(STORAGE_KEY, quality)
  } catch {
    // The choice still applies for this session when storage is unavailable
  }
}
