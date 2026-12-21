import { useCallback, useEffect, useState } from 'react'

/**
 * Minimal History API router — enough for a handful of flat pages
 * without pulling in a routing library.
 */
export function useRoute() {
  const [pathname, setPathname] = useState(() => window.location.pathname)

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = useCallback((path: string) => {
    if (path === window.location.pathname) return
    window.history.pushState(null, '', path)
    setPathname(path)
    window.scrollTo({ top: 0 })
  }, [])

  return { pathname, navigate }
}
