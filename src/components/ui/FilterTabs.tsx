interface FilterTabsProps<T extends string> {
  options: readonly T[]
  value: T
  onChange: (value: T) => void
  label: string
}

/** Windows 11–style segmented control */
export function FilterTabs<T extends string>({ options, value, onChange, label }: FilterTabsProps<T>) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-xl border border-white/[0.06] bg-sidebar p-1">
      {options.map((option) => {
        const active = option === value
        return (
          <button
            key={option}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(option)}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
              active ? 'bg-card text-ink shadow-sm ring-1 ring-white/[0.08]' : 'text-muted hover:bg-white/[0.04] hover:text-ink'
            }`}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}
