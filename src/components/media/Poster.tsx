import { memo, useEffect, useState } from 'react'
import { useI18n } from '../../i18n'
import { MEDIA_TYPES, type MediaType } from '../../media'

interface PosterProps {
  poster?: Blob
  type: MediaType
  title: string
  className?: string
  iconClassName?: string
  imageClassName?: string
}

/** Shows a locally chosen poster image, or the category icon when there isn't one. */
export const Poster = memo(function Poster({
  poster,
  type,
  title,
  className = '',
  iconClassName = 'size-8',
  imageClassName = '',
}: PosterProps) {
  const { m } = useI18n()
  const [loaded, setLoaded] = useState<{ blob: Blob; url: string }>()

  useEffect(() => {
    if (!poster) return
    const url = URL.createObjectURL(poster)
    setLoaded({ blob: poster, url })
    return () => URL.revokeObjectURL(url)
  }, [poster])

  // Only use the URL while it belongs to the current poster, so a revoked URL is never rendered
  const url = poster && loaded?.blob === poster ? loaded.url : undefined
  const Icon = MEDIA_TYPES[type].icon

  return (
    <div className={`relative overflow-hidden bg-sidebar ${className}`}>
      {url ? (
        <img
          src={url}
          alt={m.common.posterAlt(title)}
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`absolute inset-0 size-full object-cover ${imageClassName}`}
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center text-muted/50">
          <Icon className={iconClassName} strokeWidth={1.5} aria-hidden />
        </div>
      )}
    </div>
  )
})
