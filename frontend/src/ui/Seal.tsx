import { Box, keyframes } from '@mui/material'
import type { VerdictResult } from '../types'
import { VERDICT_COLOR } from '../theme'
import { Guilloche } from './Guilloche'

const stamp = keyframes`
  0%   { transform: scale(1.35) rotate(-14deg); opacity: 0; }
  55%  { transform: scale(0.96) rotate(2deg);   opacity: 1; }
  100% { transform: scale(1) rotate(0deg);      opacity: 1; }
`

const GLYPH: Record<VerdictResult, string> = {
  AUTHENTIC: 'M-11 1 -3.5 8.5 12 -7',
  SUSPECT: 'M0 -11V3M0 10v.5',
  COUNTERFEIT: 'M-9 -9 9 9M9 -9-9 9',
}

/**
 * An engraved seal in the verdict's colour: a guilloche rosette, a double ring and a glyph.
 * It stamps in once each time a new verdict arrives (the key on the parent replays it).
 */
export function Seal({ verdict, size = 128 }: { verdict: VerdictResult; size?: number }) {
  const color = VERDICT_COLOR[verdict]
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: 'relative', width: size, height: size, flexShrink: 0, color,
        animation: `${stamp} 520ms cubic-bezier(.2,.8,.2,1) both`,
      }}
    >
      <Guilloche size={size} petals={20} layers={4} strokeWidth={0.7} opacity={0.85} />
      <svg viewBox="-50 -50 100 100" width={size} height={size} style={{ position: 'absolute', inset: 0 }}>
        <circle r="31" fill="#fff" />
        <circle r="31" fill="none" stroke={color} strokeWidth="2.2" />
        <circle r="27" fill="none" stroke={color} strokeWidth="0.8" strokeDasharray="1.2 2" />
        <path d={GLYPH[verdict]} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Box>
  )
}
