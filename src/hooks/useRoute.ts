import { useCallback, useEffect, useState } from 'react'
import { stripBase, withBase } from '../lib/basePath'

interface Location {
  pathname: string
  hash: string
}

function readLocation(): Location {
  return { pathname: stripBase(window.location.pathname), hash: window.location.hash }
}

/**
 * Minimal History API router — enough for a handful of flat pages
 * without pulling in a routing library. Tracks the hash too, so links
 * like "/library#watching" can open a section with a filter applied.
 * Paths are app-relative, so it works under a sub-path such as GitHub Pages.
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
    const target = withBase(url.pathname)
    if (target === window.location.pathname && url.hash === window.location.hash) return
    window.history.pushState(null, '', target + url.hash)
    setLocation({ pathname: url.pathname, hash: url.hash })
    window.scrollTo({ top: 0 })
  }, [])

  return { ...location, navigate }
}
