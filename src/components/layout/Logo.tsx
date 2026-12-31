import { Play, Snowflake } from 'lucide-react'
import { memo } from 'react'
import { useTheme } from '../../theme'

export const Logo = memo(function Logo() {
  const { theme } = useTheme()
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid size-8 place-items-center rounded-lg bg-primary">
        <Play className="size-3.5 translate-x-px fill-canvas text-canvas" strokeWidth={2.5} aria-hidden />
      </div>
      <p className="font-display text-[15px] font-semibold tracking-tight text-ink">SoloWatching</p>
      {theme === 'new-year' && (
        <Snowflake className="size-3.5 shrink-0" style={{ color: 'var(--color-new-year-sky)' }} aria-hidden />
      )}
    </div>
  )
})
