import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'ghost' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-gradient-to-r from-primary to-secondary text-canvas shadow-[0_6px_20px_-8px_rgba(155,123,255,0.7)] hover:brightness-110',
  ghost: 'border border-white/[0.08] bg-white/[0.03] text-ink hover:bg-white/[0.07]',
  danger: 'border border-rose-400/20 bg-rose-400/[0.06] text-rose-300 hover:bg-rose-400/[0.12]',
}

export function Button({ variant = 'primary', className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
