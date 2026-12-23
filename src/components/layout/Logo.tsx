import { Play } from 'lucide-react'
import { memo } from 'react'

export const Logo = memo(function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid size-8 place-items-center rounded-lg bg-primary">
        <Play className="size-3.5 translate-x-px fill-canvas text-canvas" strokeWidth={2.5} aria-hidden />
      </div>
      <p className="font-display text-[15px] font-semibold tracking-tight text-ink">SoloWatching</p>
    </div>
  )
})
