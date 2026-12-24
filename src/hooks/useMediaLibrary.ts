import { useCallback, useEffect, useMemo, useState } from 'react'
import { deleteMedia, getAllMedia, putMedia } from '../lib/mediaDb'
import { requestPersistentStorage } from '../lib/storage'
import { byNewest, type MediaEntry } from '../media'

export type LibraryStatus = 'loading' | 'ready' | 'error'

/** Loads the library from IndexedDB and keeps React state in sync with every change. */
export function useMediaLibrary() {
  const [entries, setEntries] = useState<MediaEntry[]>([])
  const [status, setStatus] = useState<LibraryStatus>('loading')

  useEffect(() => {
    let cancelled = false
    getAllMedia()
      .then((all) => {
        if (cancelled) return
        setEntries(all.sort(byNewest))
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const save = useCallback(async (entry: MediaEntry) => {
    // Ask the browser to keep the library while we still have the user's action
    // context; failing to get persistent storage must not block saving.
    void requestPersistentStorage()
    await putMedia(entry)
    setEntries((prev) => {
      const exists = prev.some((e) => e.id === entry.id)
      return exists ? prev.map((e) => (e.id === entry.id ? entry : e)) : [entry, ...prev]
    })
  }, [])

  const remove = useCallback(async (id: string) => {
    await deleteMedia(id)
    setEntries((prev) => prev.filter((e) => e.id !== id))
  }, [])

  return useMemo(() => ({ entries, status, save, remove }), [entries, status, save, remove])
}
