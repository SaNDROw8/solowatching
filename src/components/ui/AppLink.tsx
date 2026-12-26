import type { AnchorHTMLAttributes } from 'react'
import { withBase } from '../../lib/basePath'

interface AppLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** In-app path, e.g. "/library#watching" */
  to: string
  onNavigate: (path: string) => void
}

/**
 * Anchor for in-app navigation: keeps native link behaviour (new tab via
 * Ctrl/⌘/middle click) while routing plain clicks without a page reload.
 */
export function AppLink({ to, onNavigate, onClick, ...props }: AppLinkProps) {
  return (
    <a
      href={withBase(to)}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        onNavigate(to)
      }}
      {...props}
    />
  )
}
