import { useEffect, useState } from 'react'
import { Box, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { Link as RouterLink } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { navFor } from '../nav'
import { INK, LINE, TEAL, VERDICT_COLOR } from '../theme'
import type { AnalyticsSummary } from '../types'
import { Guilloche } from '../ui/Guilloche'
import { NAV_ICONS } from '../ui/navIcons'

const ROLE_LINE: Record<string, string> = {
  ADMIN: 'You manage organizations, checkpoints, route policies and users.',
  MANUFACTURER: 'You register products, issue tags and follow them through the supply chain.',
  DISTRIBUTOR: 'You record handoffs at your checkpoints and verify incoming stock.',
  RETAILER: 'You record deliveries and verify products before they reach the shelf.',
  AUDITOR: 'You have read-only access to verdicts, alerts, analytics and audit reports.',
}

export function Dashboard() {
  const { user } = useAuth()
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null)
  const items = user ? navFor(user.role) : []
  const showsAnalytics = items.some((n) => n.path === '/analytics')

  useEffect(() => {
    if (!showsAnalytics) return
    let cancelled = false
    api<AnalyticsSummary>('/analytics/summary')
      .then((s) => { if (!cancelled && s && typeof s.tagsIssued === 'number' && s.verdicts) setSummary(s) })
      .catch(() => { /* the snapshot is optional */ })
    return () => { cancelled = true }
  }, [showsAnalytics])

  if (!user) return null

  return (
    <>
      <Box
        sx={{
          position: 'relative', overflow: 'hidden', borderRadius: 3, bgcolor: INK, color: '#fff',
          px: { xs: 3, md: 4.5 }, py: { xs: 3.5, md: 4.5 }, mb: 4,
        }}
      >
        <Guilloche size={520} petals={26} layers={6} color="#5FD3C6" opacity={0.22} style={{ position: 'absolute', right: -140, top: -190, pointerEvents: 'none' }} />
        <Box sx={{ position: 'relative' }}>
          <Typography variant="h4" component="h1">Welcome</Typography>
          <Typography sx={{ mt: 0.75, color: alpha('#fff', 0.78), maxWidth: 560 }}>
            {ROLE_LINE[user.role] ?? `Signed in as ${user.email} (${user.role}).`}
          </Typography>
          {summary && (
            <Box sx={{ mt: 3, display: 'flex', gap: { xs: 3, sm: 5 }, flexWrap: 'wrap' }}>
              <Snapshot label="Tags issued" value={summary.tagsIssued} />
              <Snapshot label="Scans in the last 7 days" value={summary.scansLast7Days} />
              <Snapshot label="Open alerts" value={summary.openAlerts} color={summary.openAlerts ? '#FF8FA3' : undefined} />
              <Snapshot label="Counterfeit verdicts" value={summary.verdicts.counterfeit} color={summary.verdicts.counterfeit ? '#FF8FA3' : undefined} />
            </Box>
          )}
        </Box>
      </Box>

      <Typography variant="h6" component="h2" sx={{ mb: 1.5 }}>What would you like to do?</Typography>
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' } }}>
        {items.map((n) => {
          const Icon = NAV_ICONS[n.path]
          const accent = n.path === '/alerts' ? VERDICT_COLOR.COUNTERFEIT : TEAL
          return (
            <Box
              key={n.path}
              component={RouterLink}
              to={n.path}
              sx={{
                display: 'flex', gap: 2, p: 2.5, borderRadius: 3, bgcolor: '#fff', border: `1px solid ${LINE}`,
                color: 'inherit', textDecoration: 'none', transition: 'border-color 120ms, box-shadow 120ms',
                '&:hover': { borderColor: alpha(accent, 0.6), boxShadow: `0 6px 20px ${alpha(INK, 0.08)}` },
              }}
            >
              <Box sx={{ width: 46, height: 46, flexShrink: 0, borderRadius: 2.5, display: 'grid', placeItems: 'center', bgcolor: alpha(accent, 0.1), color: accent }}>
                {Icon && <Icon size={22} />}
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 700 }}>{n.label}</Typography>
                <Typography variant="body2" color="text.secondary">{n.description}</Typography>
              </Box>
            </Box>
          )
        })}
      </Box>
    </>
  )
}

function Snapshot({ label, value, color = '#fff' }: { label: string; value: number; color?: string }) {
  return (
    <Box>
      <Typography sx={{ fontSize: '2rem', fontWeight: 800, fontStretch: '110%', lineHeight: 1, color }}>{value.toLocaleString()}</Typography>
      <Typography variant="body2" sx={{ mt: 0.5, color: alpha('#fff', 0.7) }}>{label}</Typography>
    </Box>
  )
}
