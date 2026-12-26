/** Deployment base path without a trailing slash, e.g. "" locally or "/solowatching-webapp" on GitHub Pages. */
const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '')

/** Convert a browser pathname under the deployment base into an app-relative pathname. */
export function stripBase(pathname: string): string {
  if (!BASE_PATH) return pathname
  if (pathname === BASE_PATH) return '/'
  if (pathname.startsWith(`${BASE_PATH}/`)) return pathname.slice(BASE_PATH.length)
  return pathname
}

/** Prefix an app-relative path with the deployment base for real links and history entries. */
export function withBase(path: string): string {
  return `${BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`
}
