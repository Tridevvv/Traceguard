import { Box, Paper, Stack, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import type { Verdict, VerdictResult } from '../types'
import { LINE, TEAL, VERDICT_COLOR } from '../theme'

const EVENT_LABEL: Record<string, string> = {
  REGISTERED: 'Registered',
  SHIPPED: 'Shipped',
  RECEIVED: 'Received',
  DELIVERED: 'Delivered',
  SOLD: 'Sold',
}

/**
 * The product's journey as a chain: one link per signed scan, oldest first. A scan that a reason
 * points at is marked in that reason's colour, so the problem shows up where it happened.
 */
export function Journey({ verdict }: { verdict: Verdict }) {
  const flagged = new Map<number, VerdictResult>()
  for (const r of verdict.reasons) {
    if (r.eventSeq === null || r.impact === null || r.impact === 'AUTHENTIC') continue
    if (flagged.get(r.eventSeq) !== 'COUNTERFEIT') flagged.set(r.eventSeq, r.impact)
  }
  const steps = verdict.timeline

  return (
    <Paper sx={{ p: { xs: 2.5, sm: 3.5 } }}>
      <Typography variant="h6">Journey</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
        Each scan is signed by the checkpoint and linked to the one before it.
      </Typography>
      <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {steps.map((t, i) => {
          const flag = flagged.get(t.seq)
          const color = flag ? VERDICT_COLOR[flag] : TEAL
          const last = i === steps.length - 1
          return (
            <Box component="li" key={t.seq} sx={{ display: 'grid', gridTemplateColumns: '40px 1fr', columnGap: 1.5 }}>
              <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
                {!last && (
                  <Box
                    aria-hidden="true"
                    sx={{
                      position: 'absolute', top: 34, bottom: -2, left: '50%', width: 10, ml: '-5px',
                      borderLeft: `2px solid ${LINE}`, borderRight: `2px solid ${LINE}`, borderRadius: 5,
                    }}
                  />
                )}
                <Box
                  aria-hidden="true"
                  sx={{
                    mt: 0.5, width: 30, height: 30, borderRadius: '50%', display: 'grid', placeItems: 'center',
                    bgcolor: flag ? color : '#fff', color: flag ? '#fff' : color,
                    border: `2px solid ${color}`, fontWeight: 700, fontSize: '0.8rem', position: 'relative',
                    boxShadow: flag ? `0 0 0 5px ${alpha(color, 0.15)}` : 'none',
                  }}
                >
                  {t.seq}
                </Box>
              </Box>
              <Box sx={{ pb: last ? 0 : 2.5, pt: 0.5, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600 }}>{`${t.eventType} at ${t.checkpointName}, ${t.locationName}`}</Typography>
                <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                  <Typography variant="body2" color="text.secondary">
                    {EVENT_LABEL[t.eventType] ?? t.eventType} {new Date(t.occurredAt).toLocaleString()}
                  </Typography>
                  {flag && (
                    <Box component="span" sx={{ fontSize: '0.75rem', fontWeight: 700, color, bgcolor: alpha(color, 0.1), px: 1, py: 0.1, borderRadius: 999 }}>
                      {flag === 'COUNTERFEIT' ? 'Failed a check' : 'Flagged for review'}
                    </Box>
                  )}
                </Stack>
              </Box>
            </Box>
          )
        })}
      </Box>
    </Paper>
  )
}
