import { Play } from 'lucide-react'

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary shadow-[0_6px_18px_-6px_rgba(155,123,255,0.65)]">
        <Play className="size-4 translate-x-px fill-canvas text-canvas" strokeWidth={2.5} />
      </div>
      <div className="leading-tight">
        <p className="font-display text-[15px] font-semibold tracking-tight text-ink">SoloWatching</p>
        <p className="text-[11px] text-muted">Personal media tracker</p>
      </div>
    </div>
  )
}
