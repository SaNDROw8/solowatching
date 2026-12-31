import type { LucideIcon } from 'lucide-react'

export interface FilterOption<T extends string> {
  value: T
  label: string
  icon?: LucideIcon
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
        const Icon = option.icon
        return (
          <button
            key={option.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[13px] font-medium leading-5 transition-[color,background-color,box-shadow,scale] duration-200 ease-smooth active:scale-[0.97] motion-reduce:active:scale-100 ${
              active
                ? 'bg-primary/15 text-primary shadow-[0_2px_12px_-6px_var(--primary-glow-tab)] ring-1 ring-inset ring-primary/20'
                : 'text-muted hover:bg-white/[0.05] hover:text-ink'
            }`}
          >
            {Icon && <Icon className="size-3.5 shrink-0" aria-hidden />}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
