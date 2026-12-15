import { Box, Typography } from '@mui/material'

/** Wordmark: a three-link chain inside a shield outline, for the signed, linked ledger. */
export function LogoMark({ size = 30, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16 2.5 4.5 7v8.2c0 6.6 4.6 12.2 11.5 14.3 6.9-2.1 11.5-7.7 11.5-14.3V7z" fill="none" stroke={color} strokeWidth="1.8" />
      <g fill="none" stroke={color} strokeWidth="1.8">
        <rect x="8.2" y="12.6" width="7.2" height="5.2" rx="2.6" />
        <rect x="16.6" y="12.6" width="7.2" height="5.2" rx="2.6" />
      </g>
      <path d="M13.4 15.2h5.2" stroke={color} strokeWidth="1.8" />
    </svg>
  )
}

export function Logo({ color = 'inherit' }: { color?: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.1, color }}>
      <LogoMark />
      <Typography component="span" sx={{ fontWeight: 800, fontSize: '1.2rem', fontStretch: '115%', letterSpacing: '-0.01em' }}>
        TraceGuard
      </Typography>
    </Box>
  )
}
