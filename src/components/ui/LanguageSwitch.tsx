import { LANGUAGE_OPTIONS, useI18n } from '../../i18n'

interface LanguageSwitchProps {
  className?: string
}

/** Two-option language toggle shared by the sidebar and Settings. */
export function LanguageSwitch({ className = '' }: LanguageSwitchProps) {
  const { language, setLanguage, m } = useI18n()
  return (
    <div
      role="group"
      aria-label={m.language.switchLabel}
      className={`grid grid-cols-2 gap-0.5 rounded-lg border border-line bg-sidebar p-0.5 ${className}`}
    >
      {LANGUAGE_OPTIONS.map((option) => {
        const active = option.value === language
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLanguage(option.value)}
            aria-pressed={active}
            className={`rounded-md px-2 py-1.5 text-xs font-medium transition-[color,background-color,box-shadow,scale] duration-200 ease-smooth active:scale-[0.97] motion-reduce:active:scale-100 ${
              active
                ? 'bg-primary text-canvas shadow-[0_2px_12px_-6px_var(--primary-glow-switch)]'
                : 'text-muted hover:bg-white/[0.05] hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
