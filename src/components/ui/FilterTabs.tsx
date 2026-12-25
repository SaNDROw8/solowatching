export interface FilterOption<T extends string> {
  value: T
  label: string
}

interface FilterTabsProps<T extends string> {
  options: readonly FilterOption<T>[]
  value: T
  onChange: (value: T) => void
  label: string
}

/** Minimal segmented control */
export function FilterTabs<T extends string>({ options, value, onChange, label }: FilterTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex w-fit max-w-full flex-wrap gap-0.5 rounded-xl bg-white/[0.03] p-1"
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`rounded-lg px-2.5 py-1 text-[13px] font-medium leading-5 transition-colors ${
              active
                ? 'bg-primary/15 text-primary ring-1 ring-inset ring-primary/20'
                : 'text-muted hover:bg-white/[0.04] hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
