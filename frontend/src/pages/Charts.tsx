import { Box, Paper, Stack, Tooltip, Typography } from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import type { ReactNode } from 'react'
import { LINE } from '../theme'

/**
 * Small, dependency-free charts for the analytics page, drawn with plain boxes.
 * Every bar carries a text label (and an aria-label), so the numbers stay readable without hovering.
 */

export function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <Paper sx={{ p: { xs: 2.5, sm: 3 } }} aria-label={title} role="region">
      <Typography variant="h6">{title}</Typography>
      {subtitle && <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>{subtitle}</Typography>}
      {children}
    </Paper>
  )
}

export function StatCard({ label, value, color = 'text.primary' }: { label: string; value: number; color?: string }) {
  return (
    <Paper sx={{ p: 2.5, position: 'relative', overflow: 'hidden' }}>
      <Box aria-hidden="true" sx={{ position: 'absolute', left: 0, top: 0, right: 0, height: 3, bgcolor: color === 'text.primary' ? 'primary.main' : color }} />
      <Typography sx={{ fontSize: '2.1rem', fontWeight: 800, fontStretch: '110%', lineHeight: 1.1, color }}>{value.toLocaleString()}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{label}</Typography>
    </Paper>
  )
}

export interface BarItem {
  label: string
  value: number
  color?: string
}

/** Horizontal bars in the order given. mono shows labels in monospace (for reason codes). */
export function BarList({ items, empty = 'No data in this period.', mono = false }: { items: BarItem[]; empty?: string; mono?: boolean }) {
  const max = Math.max(1, ...items.map((i) => i.value))
  if (items.length === 0 || items.every((i) => i.value === 0)) {
    return <Typography color="text.secondary">{empty}</Typography>
  }
  return (
    <Stack spacing={1.25}>
      {items.map((i) => (
        <Box key={i.label} aria-label={`${i.label}: ${i.value}`}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.25 }}>
            <Typography variant="body2" sx={{ fontFamily: mono ? '"JetBrains Mono", monospace' : undefined, fontSize: mono ? '0.8rem' : undefined }}>
              {i.label}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{i.value}</Typography>
          </Stack>
          <Box sx={{ height: 8, bgcolor: '#EBF0EE', borderRadius: 999 }}>
            <Box sx={{ height: '100%', width: `${(i.value / max) * 100}%`, bgcolor: i.color ?? 'primary.main', borderRadius: 999, transition: 'width 400ms ease' }} />
          </Box>
        </Box>
      ))}
    </Stack>
  )
}

/** One column per day, oldest on the left. Hover shows the date and count. */
export function DailyColumns({ days, color = 'primary.main' }: { days: { date: string; count: number }[]; color?: string }) {
  const max = Math.max(1, ...days.map((d) => d.count))
  const total = days.reduce((s, d) => s + d.count, 0)
  return (
    <Box>
      <Stack direction="row" spacing={0.4} sx={{ height: 160, alignItems: 'flex-end', borderBottom: `1px solid ${LINE}`, backgroundImage: `repeating-linear-gradient(to top, transparent 0 39px, ${LINE} 39px 40px)` }}>
        {days.map((d) => (
          <Tooltip key={d.date} title={`${d.date}: ${d.count}`}>
            <Box
              aria-label={`${d.date}: ${d.count}`}
              sx={{
                flex: 1, minWidth: 2, height: `${Math.max(d.count ? 4 : 1, (d.count / max) * 100)}%`,
                bgcolor: d.count ? color : '#E6ECEA', borderRadius: '3px 3px 0 0', opacity: d.count ? 0.9 : 1,
                transition: 'opacity 120ms', '&:hover': { opacity: 1 },
              }}
            />
          </Tooltip>
        ))}
      </Stack>
      <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 0.5 }}>
        <Typography variant="caption" color="text.secondary">{days[0]?.date}</Typography>
        <Typography variant="caption" color="text.secondary">Total {total} · peak {days.length ? Math.max(...days.map((d) => d.count)) : 0}</Typography>
        <Typography variant="caption" color="text.secondary">{days[days.length - 1]?.date}</Typography>
      </Stack>
    </Box>
  )
}

/** A ring split into coloured arcs with the total in the middle, and a legend beside it. */
export function StackedBar({ items }: { items: BarItem[] }) {
  const theme = useTheme()
  const total = items.reduce((s, i) => s + i.value, 0)
  if (total === 0) return <Typography color="text.secondary">No tags verified yet.</Typography>

  // Resolve palette paths such as 'success.main' to real colours for SVG.
  const resolve = (c?: string): string => {
    if (!c) return theme.palette.primary.main
    const [k, shade] = c.split('.')
    const entry = (theme.palette as unknown as Record<string, Record<string, string>>)[k]
    return entry?.[shade] ?? c
  }
  const R = 52
  const C = 2 * Math.PI * R
  const shown = items.filter((i) => i.value > 0)
  const arcs = shown.map((i, idx) => ({
    ...i,
    len: (i.value / total) * C,
    offset: shown.slice(0, idx).reduce((sum, p) => sum + (p.value / total) * C, 0),
    stroke: resolve(i.color),
  }))

  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 2, sm: 4 }} sx={{ alignItems: { sm: 'center' } }}>
      <Box sx={{ position: 'relative', width: 148, height: 148, flexShrink: 0 }}>
        <svg viewBox="0 0 140 140" width="148" height="148" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="70" cy="70" r={R} fill="none" stroke="#EBF0EE" strokeWidth="18" />
          {arcs.map((a) => (
            <circle
              key={a.label}
              aria-label={`${a.label}: ${a.value}`}
              role="img"
              cx="70" cy="70" r={R} fill="none" stroke={a.stroke} strokeWidth="18"
              strokeDasharray={`${Math.max(0, a.len - 1.5)} ${C}`}
              strokeDashoffset={-a.offset}
            />
          ))}
        </svg>
        <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
          <Box>
            <Typography sx={{ fontSize: '1.7rem', fontWeight: 800, lineHeight: 1 }}>{total}</Typography>
            <Typography variant="caption" color="text.secondary">tags</Typography>
          </Box>
        </Box>
      </Box>
      <Stack spacing={1.1}>
        {items.map((i) => (
          <Stack key={i.label} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Box sx={{ width: 12, height: 12, borderRadius: '3px', bgcolor: i.color, boxShadow: `0 0 0 3px ${alpha(resolve(i.color), 0.15)}` }} />
            <Typography variant="body2">
              {i.label} <b>{i.value}</b> ({Math.round((i.value / total) * 100)}%)
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Stack>
  )
}
