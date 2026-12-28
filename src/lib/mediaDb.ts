import type { MediaEntry } from '../media'

/**
 * Tiny IndexedDB wrapper. The whole library lives in one object store
 * in the user's browser — nothing is sent anywhere.
 */
const DB_NAME = 'solowatching'
const DB_VERSION = 1
const STORE = 'media'

let dbPromise: Promise<IDBDatabase> | undefined

function openDb(): Promise<IDBDatabase> {
  dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('This browser does not support IndexedDB.'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('The library is open in another tab with an older version.'))
  }).catch((error: unknown) => {
    dbPromise = undefined // allow a retry later
    throw error
  })
  return dbPromise
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb()
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode)
    const request = action(tx.objectStore(STORE))
    tx.oncomplete = () => resolve(request.result)
    tx.onerror = () => reject(tx.error ?? request.error)
    tx.onabort = () => reject(tx.error ?? new Error('The change could not be saved.'))
  })
}

export function getAllMedia(): Promise<MediaEntry[]> {
  return run('readonly', (store) => store.getAll() as IDBRequest<MediaEntry[]>)
}

export async function putMedia(entry: MediaEntry): Promise<void> {
  await run('readwrite', (store) => store.put(entry))
}

export async function deleteMedia(id: string): Promise<void> {
  await run('readwrite', (store) => store.delete(id))
}

/** Writes several entries atomically (used by Shikimori import). */
export async function putManyMedia(entries: MediaEntry[]): Promise<void> {
  if (entries.length === 0) return
  const db = await openDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    const store = tx.objectStore(STORE)
    for (const entry of entries) store.put(entry)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('The changes could not be saved.'))
    tx.onabort = () => reject(tx.error ?? new Error('The changes were cancelled.'))
  })
}

/** Replaces the whole library in one transaction (used when restoring a backup). */
export async function replaceAllMedia(entries: MediaEntry[]): Promise<void> {
  const db = await openDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    const store = tx.objectStore(STORE)
    store.clear()
    for (const entry of entries) store.put(entry)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('The library could not be restored.'))
    tx.onabort = () => reject(tx.error ?? new Error('The restore was cancelled.'))
  })
}
