import { useCallback, useEffect, useMemo, useState } from 'react'
import { deleteMedia, getAllMedia, putManyMedia, putMedia, replaceAllMedia } from '../lib/mediaDb'
import { requestPersistentStorage } from '../lib/storage'
import { byNewest, type MediaEntry } from '../media'

type LibraryStatus = 'loading' | 'ready' | 'error'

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

  const restore = useCallback(async (restored: MediaEntry[]) => {
    void requestPersistentStorage()
    await replaceAllMedia(restored)
    setEntries([...restored].sort(byNewest))
  }, [])

  const clear = useCallback(async () => {
    void requestPersistentStorage()
    await replaceAllMedia([])
    setEntries([])
  }, [])

  const saveMany = useCallback(async (toSave: MediaEntry[]) => {
    if (toSave.length === 0) return
    void requestPersistentStorage()
    await putManyMedia(toSave)
    setEntries((prev) => {
      const byId = new Map(prev.map((entry) => [entry.id, entry]))
      for (const entry of toSave) byId.set(entry.id, entry)
      return [...byId.values()].sort(byNewest)
    })
  }, [])

  return useMemo(
    () => ({ entries, status, save, remove, restore, clear, saveMany }),
    [entries, status, save, remove, restore, clear, saveMany],
  )
}
