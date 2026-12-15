import { Alert, AlertTitle, Box, Paper, Stack, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import type { Verdict, VerdictReason, VerdictResult } from '../types'
import { MONO, VERDICT_COLOR } from '../theme'
import { Guilloche } from '../ui/Guilloche'
import { Seal } from '../ui/Seal'

const SUMMARY: Record<VerdictResult, { headline: string; summary: string }> = {
  AUTHENTIC: { headline: 'Genuine product', summary: 'Signatures, hash chain, route and timing all check out.' },
  SUSPECT: { headline: 'Needs review', summary: 'The record is intact, but something needs a person to look at it.' },
  COUNTERFEIT: { headline: 'Do not accept this item', summary: 'The tag or its history failed verification.' },
}

/** Worst impact first, informational reasons (impact null) last. */
const RANK: Record<string, number> = { COUNTERFEIT: 0, SUSPECT: 1, AUTHENTIC: 2, null: 3 }

function sortReasons(reasons: VerdictReason[]): VerdictReason[] {
  return [...reasons].sort((a, b) => RANK[String(a.impact)] - RANK[String(b.impact)])
}

function severityOf(impact: VerdictResult | null): 'error' | 'warning' | 'info' {
  if (impact === 'COUNTERFEIT') return 'error'
  if (impact === 'SUSPECT') return 'warning'
  return 'info'
}

/** Shows the AUTHENTIC / SUSPECT / COUNTERFEIT verdict for one tag and every reason behind it. */
export function VerdictPanel({ verdict }: { verdict: Verdict }) {
  const color = VERDICT_COLOR[verdict.verdict]
  const copy = SUMMARY[verdict.verdict]
  const reasons = sortReasons(verdict.reasons)

  return (
    <Paper sx={{ overflow: 'hidden' }} aria-label="Verification result">
      <Box
        sx={{
          position: 'relative', p: { xs: 2.5, sm: 3.5 },
          bgcolor: alpha(color, 0.06), borderBottom: `1px solid ${alpha(color, 0.18)}`,
        }}
      >
        <Guilloche
          size={360}
          petals={28}
          layers={6}
          color={color}
          opacity={0.1}
          style={{ position: 'absolute', right: -90, top: -110, pointerEvents: 'none' }}
        />
        <Stack
          key={`${verdict.tagId}-${verdict.verifiedAt}`}
          direction={{ xs: 'column', sm: 'row' }}
          spacing={{ xs: 2, sm: 3.5 }}
          sx={{ alignItems: { sm: 'center' }, position: 'relative' }}
        >
          <Seal verdict={verdict.verdict} />
          <Box sx={{ minWidth: 0 }}>
            <Box
              role="status"
              sx={{ color, fontWeight: 800, fontStretch: '118%', fontSize: { xs: '1.9rem', sm: '2.3rem' }, lineHeight: 1, letterSpacing: '0.01em' }}
            >
              {verdict.verdict}
            </Box>
            <Typography sx={{ mt: 1, fontWeight: 650, fontSize: '1.05rem' }}>{copy.headline}. <Box component="span" sx={{ fontWeight: 400, color: 'text.secondary' }}>{copy.summary}</Box></Typography>
            <Stack direction="row" spacing={2} useFlexGap sx={{ mt: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
              <Box component="code" sx={{ fontFamily: MONO, fontSize: '0.9rem', px: 1, py: 0.25, borderRadius: 1, bgcolor: '#fff', border: '1px solid', borderColor: 'divider' }}>
                {verdict.tagId}
              </Box>
              <Typography variant="body2" color="text.secondary">
                Checked {new Date(verdict.verifiedAt).toLocaleString()}, {verdict.timeline.length} scan(s) in history
              </Typography>
            </Stack>
          </Box>
        </Stack>
      </Box>

      <Box sx={{ p: { xs: 2.5, sm: 3.5 } }}>
        <Typography variant="h6" sx={{ mb: 1.5 }}>
          {reasons.length === 0 ? 'No problems found' : `Reasons (${reasons.length})`}
        </Typography>
        {reasons.length === 0 && (
          <Typography color="text.secondary">Every event is signed, every link in the hash chain matches, and the route and timing fit the policy.</Typography>
        )}
        <Stack spacing={1}>
          {reasons.map((r, i) => (
            <Alert key={`${r.code}-${r.eventSeq ?? 'x'}-${i}`} severity={severityOf(r.impact)}>
              <AlertTitle sx={{ fontFamily: MONO, fontSize: '0.85rem', fontWeight: 600, mb: 0.25 }}>
                {r.code}
                {r.eventSeq !== null && ` · event #${r.eventSeq}`}
              </AlertTitle>
              {r.message}
            </Alert>
          ))}
        </Stack>
      </Box>
    </Paper>
  )
}
