import { useState, type FormEvent } from 'react'
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { INK } from '../theme'
import { Guilloche } from '../ui/Guilloche'
import { LogoMark } from '../ui/Logo'

export function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={from} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await login(email.trim(), password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401 ? 'Invalid email or password.' : 'Could not sign in. Is the backend running?')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Paper sx={{ maxWidth: 880, mx: 'auto', overflow: 'hidden', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
      <Box
        aria-hidden="true"
        sx={{ display: { xs: 'none', md: 'grid' }, placeItems: 'center', position: 'relative', bgcolor: INK, color: '#5FD3C6', minHeight: 440, overflow: 'hidden' }}
      >
        <Guilloche size={460} petals={22} layers={7} strokeWidth={0.55} opacity={0.6} style={{ position: 'absolute' }} />
        <Box sx={{ position: 'relative', width: 104, height: 104, borderRadius: '50%', bgcolor: INK, display: 'grid', placeItems: 'center', color: '#fff', border: `2px solid ${alpha('#5FD3C6', 0.7)}` }}>
          <LogoMark size={52} />
        </Box>
      </Box>
      <Box component="form" onSubmit={submit} sx={{ p: { xs: 3, sm: 5 } }}>
        <Stack spacing={2.25}>
          <Box>
            <Typography variant="h5" component="h1">Sign in</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>For manufacturers, distributors, retailers and auditors.</Typography>
          </Box>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button type="submit" variant="contained" size="large" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
          <Typography variant="body2" color="text.secondary">Checking a single product? You don’t need an account: use the tag check on the home page.</Typography>
        </Stack>
      </Box>
    </Paper>
  )
}
