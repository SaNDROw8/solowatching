import { useCallback, useEffect, useState } from 'react'

interface Location {
  pathname: string
  hash: string
}

function readLocation(): Location {
  return { pathname: window.location.pathname, hash: window.location.hash }
}

/**
 * Minimal History API router — enough for a handful of flat pages
 * without pulling in a routing library. Tracks the hash too, so links
 * like "/library#watching" can open a section with a filter applied.
 */
export function useRoute() {
  const [location, setLocation] = useState<Location>(readLocation)

  useEffect(() => {
    const onPopState = () => setLocation(readLocation())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = useCallback((path: string) => {
    const url = new URL(path, window.location.origin)
    if (url.pathname === window.location.pathname && url.hash === window.location.hash) return
    window.history.pushState(null, '', url.pathname + url.hash)
    setLocation({ pathname: url.pathname, hash: url.hash })
    window.scrollTo({ top: 0 })
  }, [])

  return { ...location, navigate }
}
