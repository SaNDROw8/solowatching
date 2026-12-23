interface FilterTabsProps<T extends string> {
  options: readonly T[]
  value: T
  onChange: (value: T) => void
  label: string
}

/** Minimal segmented control */
export function FilterTabs<T extends string>({ options, value, onChange, label }: FilterTabsProps<T>) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex flex-wrap gap-0.5 rounded-lg border border-line bg-sidebar p-1">
      {options.map((option) => {
        const active = option === value
        return (
          <button
            key={option}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(option)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              active ? 'bg-card text-ink' : 'text-muted hover:text-ink'
            }`}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}
