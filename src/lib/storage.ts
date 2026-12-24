/**
 * Persistent storage helpers. IndexedDB data normally survives closing the
 * browser, and the Storage API lets us ask the browser not to evict it
 * automatically when the device runs low on space.
 */
export type StoragePersistence = 'persistent' | 'best-effort' | 'unsupported'

function storageManager(): StorageManager | undefined {
  if (typeof navigator === 'undefined') return undefined
  return navigator.storage
}

export async function getStoragePersistence(): Promise<StoragePersistence> {
  const storage = storageManager()
  if (!storage || typeof storage.persisted !== 'function') return 'unsupported'
  try {
    return (await storage.persisted()) ? 'persistent' : 'best-effort'
  } catch {
    return 'unsupported'
  }
}

/** Asks the browser to keep this origin's saved library out of automatic cleanup. */
export async function requestPersistentStorage(): Promise<boolean> {
  const storage = storageManager()
  if (!storage || typeof storage.persist !== 'function') return false
  try {
    if (await storage.persisted()) return true
    return await storage.persist()
  } catch {
    return false
  }
}
