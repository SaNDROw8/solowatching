import { useEffect, useState } from 'react'
import { MEDIA_TYPES, type MediaType } from '../../media'

interface PosterProps {
  poster?: Blob
  type: MediaType
  title: string
  className?: string
  iconClassName?: string
}

/** Shows a locally chosen poster image, or the category icon when there isn't one. */
export function Poster({ poster, type, title, className = '', iconClassName = 'size-8' }: PosterProps) {
  const [url, setUrl] = useState<string>()

  useEffect(() => {
    if (!poster) {
      setUrl(undefined)
      return
    }
    const objectUrl = URL.createObjectURL(poster)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [poster])

  const Icon = MEDIA_TYPES[type].icon

  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-primary/15 via-sidebar to-secondary/10 ${className}`}>
      {url ? (
        <img src={url} alt={`Poster for ${title}`} className="absolute inset-0 size-full object-cover" />
      ) : (
        <div className="absolute inset-0 grid place-items-center text-primary/60">
          <Icon className={iconClassName} strokeWidth={1.5} aria-hidden />
        </div>
      )}
    </div>
  )
}
