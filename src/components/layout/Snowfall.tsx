import type { CSSProperties } from 'react'
import { useTheme } from '../../theme'

interface Snowflake {
  left: number
  size: number
  duration: number
  delay: number
  drift: number
  opacity: number
  glyph: string
}

// A small, fixed set keeps the snowfall sparse and calm
const SNOWFLAKES: readonly Snowflake[] = [
  { left: 6, size: 12, duration: 29, delay: -4, drift: 32, opacity: 0.5, glyph: '❄' },
  { left: 15, size: 8, duration: 34, delay: -19, drift: -24, opacity: 0.38, glyph: '❅' },
  { left: 23, size: 14, duration: 31, delay: -11, drift: 40, opacity: 0.55, glyph: '❆' },
  { left: 32, size: 9, duration: 26, delay: -23, drift: -30, opacity: 0.42, glyph: '❄' },
  { left: 41, size: 11, duration: 37, delay: -7, drift: 28, opacity: 0.48, glyph: '❅' },
  { left: 49, size: 7, duration: 30, delay: -27, drift: -18, opacity: 0.34, glyph: '❄' },
  { left: 57, size: 13, duration: 33, delay: -15, drift: 36, opacity: 0.52, glyph: '❆' },
  { left: 64, size: 10, duration: 28, delay: -2, drift: -28, opacity: 0.44, glyph: '❅' },
  { left: 72, size: 8, duration: 35, delay: -21, drift: 24, opacity: 0.36, glyph: '❄' },
  { left: 79, size: 15, duration: 32, delay: -9, drift: -36, opacity: 0.56, glyph: '❆' },
  { left: 86, size: 9, duration: 27, delay: -25, drift: 30, opacity: 0.4, glyph: '❅' },
  { left: 93, size: 12, duration: 36, delay: -13, drift: -26, opacity: 0.5, glyph: '❄' },
  { left: 11, size: 7, duration: 38, delay: -30, drift: 22, opacity: 0.32, glyph: '❆' },
  { left: 68, size: 11, duration: 39, delay: -17, drift: 26, opacity: 0.46, glyph: '❄' },
]

/** Sparse falling snowflakes and a festive ribbon shown only with the temporary New Year theme. */
export function Snowfall() {
  const { theme } = useTheme()
  if (theme !== 'new-year') return null

  return (
    <>
      <div className="new-year-ribbon" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="snowfall" aria-hidden="true">
        {SNOWFLAKES.map((flake, index) => (
          <span
            key={index}
            className="snowflake"
            style={
              {
                left: `${flake.left}%`,
                fontSize: `${flake.size}px`,
                '--snow-duration': `${flake.duration}s`,
                '--snow-delay': `${flake.delay}s`,
                '--snow-drift': `${flake.drift}px`,
                '--snow-opacity': flake.opacity,
              } as CSSProperties
            }
          >
            {flake.glyph}
          </span>
        ))}
      </div>
    </>
  )
}
