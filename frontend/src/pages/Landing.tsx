import { useState, type FormEvent } from 'react'
import { Box, Button, Stack, TextField, Typography, keyframes } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { useNavigate } from 'react-router-dom'
import { INK, MONO, TEAL, VERDICT_COLOR } from '../theme'
import { Guilloche } from '../ui/Guilloche'
import { LinkIcon, ScanIcon, ShieldIcon } from '../ui/icons'
import { LogoMark } from '../ui/Logo'

const reveal = keyframes`
  from { opacity: 0; transform: rotate(-24deg) scale(.92); }
  to   { opacity: 1; transform: rotate(0) scale(1); }
`

/** Seeded demo tags, one per verdict, so a visitor can see each outcome in one click. */
const SAMPLES = [
  { id: 'TG-DEMO-GENUINE', note: 'Clean history', color: VERDICT_COLOR.AUTHENTIC },
  { id: 'TG-DEMO-DETOUR', note: 'Skipped a stop', color: VERDICT_COLOR.SUSPECT },
  { id: 'TG-DEMO-CLONED', note: 'Cloned tag', color: VERDICT_COLOR.COUNTERFEIT },
  { id: 'TG-DEMO-TAMPERED', note: 'Edited record', color: VERDICT_COLOR.COUNTERFEIT },
]

const STEPS = [
  { icon: ScanIcon, title: 'Signed at every handoff', text: 'Each checkpoint signs the scan with its own key when the product arrives.' },
  { icon: LinkIcon, title: 'Linked into a chain', text: 'Every scan carries the hash of the one before, so no record can be edited quietly.' },
  { icon: ShieldIcon, title: 'Checked against the route', text: 'The verdict tests signatures, the chain, the approved route and travel times.' },
]

export function Landing() {
  const [tagId, setTagId] = useState('')
  const navigate = useNavigate()

  const open = (id: string) => navigate(`/check/${encodeURIComponent(id)}`)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const id = tagId.trim()
    if (id) open(id)
  }

  return (
    <Stack spacing={{ xs: 5, md: 7 }}>
      <Box
        sx={{
          position: 'relative', overflow: 'hidden', borderRadius: 4, bgcolor: INK, color: '#fff',
          px: { xs: 3, sm: 5, md: 7 }, py: { xs: 5, md: 8 },
          display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.15fr 0.85fr' }, alignItems: 'center', gap: 4,
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Typography variant="h3" component="h1" sx={{ fontSize: { xs: '2.3rem', sm: '3rem', md: '3.4rem' }, maxWidth: 560 }}>
            Is this product genuine?
          </Typography>
          <Typography sx={{ mt: 2, maxWidth: 520, fontSize: '1.1rem', color: alpha('#fff', 0.78) }}>
            Type the tag ID from the label, or scan its QR code. TraceGuard checks every signed handoff from the factory to the shelf.
          </Typography>

          <Box component="form" onSubmit={submit} sx={{ mt: 4, maxWidth: 560 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                fullWidth
                label="Tag ID"
                placeholder="TG-0123456789AB"
                value={tagId}
                onChange={(e) => setTagId(e.target.value)}
                slotProps={{ htmlInput: { style: { fontFamily: MONO } } }}
                sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#fff' }, '& .MuiInputLabel-root:not(.Mui-focused):not(.MuiInputLabel-shrink)': { color: 'text.secondary' } }}
              />
              <Button type="submit" variant="contained" size="large" disabled={!tagId.trim()}
                sx={{ px: 4, bgcolor: '#5FD3C6', color: INK, '&:hover': { bgcolor: '#7FE0D5' }, '&.Mui-disabled': { bgcolor: alpha('#fff', 0.18), color: alpha('#fff', 0.55) } }}>
                Verify
              </Button>
            </Stack>
            <Typography variant="body2" sx={{ mt: 1.25, color: alpha('#fff', 0.65) }}>
              No account needed.
            </Typography>
          </Box>

          <Box sx={{ mt: 4 }}>
            <Typography variant="body2" sx={{ color: alpha('#fff', 0.7), mb: 1.25 }}>Or try a sample tag:</Typography>
            <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
              {SAMPLES.map((s) => (
                <Button
                  key={s.id}
                  onClick={() => open(s.id)}
                  title={s.note}
                  sx={{
                    color: '#fff', bgcolor: alpha('#fff', 0.07), border: `1px solid ${alpha('#fff', 0.16)}`, borderRadius: 999,
                    px: 1.5, py: 0.6, fontFamily: MONO, fontWeight: 500, fontSize: '0.8rem',
                    '&:hover': { bgcolor: alpha('#fff', 0.14) },
                  }}
                  startIcon={<Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: s.color, boxShadow: `0 0 0 3px ${alpha(s.color, 0.3)}` }} />}
                >
                  {s.id}
                </Button>
              ))}
            </Stack>
          </Box>
        </Box>

        <Box
          aria-hidden="true"
          sx={{
            position: { xs: 'absolute', md: 'relative' }, right: { xs: -180, md: 'auto' }, top: { xs: -120, md: 'auto' },
            opacity: { xs: 0.35, md: 1 }, justifySelf: 'center', width: 420, height: 420,
          }}
        >
          <Box sx={{ position: 'absolute', inset: 0, color: '#5FD3C6', animation: `${reveal} 1.4s cubic-bezier(.2,.7,.2,1) both` }}>
            <Guilloche size={420} petals={30} layers={6} strokeWidth={0.8} opacity={0.95} />
          </Box>
          <Box sx={{ position: 'absolute', inset: 0, color: '#fff', animation: `${reveal} 1.8s cubic-bezier(.2,.7,.2,1) both` }}>
            <Guilloche size={420} petals={13} layers={2} strokeWidth={0.6} opacity={0.4} />
          </Box>
          <Box
            sx={{
              position: 'absolute', left: '50%', top: '50%', width: 132, height: 132, ml: '-66px', mt: '-66px', borderRadius: '50%',
              bgcolor: INK, border: `2px solid ${alpha('#5FD3C6', 0.8)}`, display: 'grid', placeItems: 'center', color: '#fff',
              boxShadow: `0 0 0 8px ${INK}, 0 0 0 9px ${alpha('#5FD3C6', 0.4)}`,
            }}
          >
            <LogoMark size={64} />
          </Box>
        </Box>
      </Box>

      <Box component="section" aria-labelledby="how-heading">
        <Typography id="how-heading" variant="h5" sx={{ mb: 3 }}>How a check works</Typography>
        <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: { xs: 2.5, md: 0 }, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
          {STEPS.map((s, i) => (
            <Box component="li" key={s.title} sx={{ position: 'relative', pr: { md: 4 } }}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1.5 }}>
                <Box sx={{ width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: alpha(TEAL, 0.1), color: TEAL, flexShrink: 0 }}>
                  <s.icon size={22} />
                </Box>
                <Typography sx={{ fontWeight: 700, color: TEAL, fontSize: '0.9rem' }}>Step {i + 1}</Typography>
                {i < STEPS.length - 1 && (
                  <Box aria-hidden="true" sx={{ display: { xs: 'none', md: 'block' }, flexGrow: 1, borderTop: `2px dashed ${alpha(TEAL, 0.35)}`, mr: 2 }} />
                )}
              </Stack>
              <Typography variant="h6" component="h3">{s.title}</Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: 320 }}>{s.text}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Stack>
  )
}
