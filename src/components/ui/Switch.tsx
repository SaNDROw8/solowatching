interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  disabled?: boolean
}

/** Accessible on/off switch. */
export function Switch({ checked, onChange, label, disabled = false }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-[background-color,border-color] duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? 'border-primary/60 bg-primary/25' : 'border-line bg-sidebar'
      }`}
    >
      <span
        aria-hidden
        className={`size-4 rounded-full transition-[translate,background-color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none ${
          checked
            ? 'translate-x-[22px] bg-primary shadow-[0_2px_8px_-2px_var(--primary-glow-button)]'
            : 'translate-x-0 bg-muted/70'
        }`}
      />
    </button>
  )
}
