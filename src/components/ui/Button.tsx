import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'ghost' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-primary text-canvas hover:bg-primary/90 hover:shadow-[0_8px_22px_-10px_var(--primary-glow-button)]',
  ghost: 'border border-line text-ink hover:border-white/15 hover:bg-white/[0.05]',
  danger: 'border border-rose-400/20 text-rose-300 hover:bg-rose-400/10',
}

export function Button({ variant = 'primary', className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-[color,background-color,border-color,box-shadow,scale] duration-200 ease-smooth active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 motion-reduce:active:scale-100 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
