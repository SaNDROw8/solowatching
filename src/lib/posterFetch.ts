const MAX_POSTER_BYTES = 10 * 1024 * 1024
const ACCEPT_IMAGES = 'image/avif,image/webp,image/apng,image/png,image/jpeg,image/*;q=0.8'

function abortError() {
  return new DOMException('The operation was aborted.', 'AbortError')
}

/**
 * Downloads an image as a Blob with a timeout while honouring the caller's abort signal.
 * Returns null for failed/invalid images; throws AbortError only when the caller aborts.
 */
export async function fetchImageBlob(
  url: string,
  parent: AbortSignal,
  timeoutMs = 8000,
): Promise<Blob | null> {
  if (parent.aborted) throw abortError()
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  const abort = () => controller.abort()
  parent.addEventListener('abort', abort, { once: true })
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: ACCEPT_IMAGES } })
    if (!response.ok) return null
    const contentType = (response.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
    if (!contentType.startsWith('image/') || contentType === 'image/svg+xml') return null
    const blob = await response.blob()
    if (blob.size === 0 || blob.size > MAX_POSTER_BYTES) return null
    return blob.type.startsWith('image/') ? blob : new Blob([blob], { type: contentType })
  } catch (error) {
    if (parent.aborted) throw abortError()
    return null
  } finally {
    window.clearTimeout(timer)
    parent.removeEventListener('abort', abort)
  }
}
