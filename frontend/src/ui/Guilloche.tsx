import { useMemo } from 'react'

/**
 * Guilloche line-work, the fine interlaced curves printed on banknotes and passports to make
 * them hard to copy. Each band is a set of phase-shifted waves around a circle; the overlapping
 * strokes give the engraved, moiré look.
 */

/**
 * One closed wave around a circle: radius r0 rippled by two harmonics of n petals.
 * Several copies with shifted phase interlace into a band, as on a banknote rosette.
 */
function wave(cx: number, cy: number, r0: number, amp: number, n: number, phase: number, steps = 480): string {
  let path = ''
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * 2 * Math.PI
    const r = r0 + amp * Math.sin(n * t + phase) + amp * 0.35 * Math.sin(2 * n * t - phase * 2)
    const x = cx + r * Math.cos(t)
    const y = cy + r * Math.sin(t)
    path += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return `${path}Z`
}

export interface GuillocheProps {
  size?: number
  /** Number of petals; higher is finer. */
  petals?: number
  /** Number of nested layers. */
  layers?: number
  color?: string
  opacity?: number
  strokeWidth?: number
  className?: string
  style?: React.CSSProperties
}

/** A decorative rosette. Hidden from screen readers. */
export function Guilloche({
  size = 400, petals = 24, layers = 6, color = 'currentColor', opacity = 1, strokeWidth = 0.6, className, style,
}: GuillocheProps) {
  const paths = useMemo(() => {
    const c = size / 2
    const out: string[] = []
    const copies = 7
    for (let b = 0; b < layers; b++) {
      const r0 = c * (0.84 - (b * 0.62) / layers)
      const amp = c * 0.075 * (1 - b * 0.07)
      const n = petals - b * 2 > 4 ? petals - b * 2 : petals
      for (let k = 0; k < copies; k++) {
        out.push(wave(c, c, r0, amp, n, (k / copies) * Math.PI))
      }
    }
    return out
  }, [size, petals, layers])

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ display: 'block', ...style }}
    >
      <g fill="none" stroke={color} strokeWidth={strokeWidth} opacity={opacity}>
        {paths.map((d, i) => <path key={i} d={d} />)}
      </g>
    </svg>
  )
}
