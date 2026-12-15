import { useState } from 'react'
import { Box, Button, IconButton, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { Link as RouterLink, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from './auth/useAuth'
import { navFor } from './nav'
import { INK, TEAL } from './theme'
import { Guilloche } from './ui/Guilloche'
import { CloseIcon, LogoutIcon, MenuIcon } from './ui/icons'
import { NAV_ICONS } from './ui/navIcons'
import { Logo } from './ui/Logo'

const SIDEBAR = 252

const ROLE_LABEL: Record<string, string> = {
  ADMIN: 'Administrator',
  MANUFACTURER: 'Manufacturer',
  DISTRIBUTOR: 'Distributor',
  RETAILER: 'Retailer',
  AUDITOR: 'Auditor',
}

export function Layout() {
  const { user } = useAuth()
  return user ? <StaffShell /> : <PublicShell />
}

/** Signed-out visitors: a slim ink bar and the page. */
function PublicShell() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Box
        component="header"
        className="no-print"
        sx={{ bgcolor: INK, color: '#fff', px: { xs: 2, md: 4 }, height: 64, display: 'flex', alignItems: 'center' }}
      >
        <Box component={RouterLink} to="/" sx={{ color: 'inherit', textDecoration: 'none' }} aria-label="TraceGuard home">
          <Logo />
        </Box>
        <Box sx={{ flexGrow: 1 }} />
        <Button
          component={RouterLink}
          to="/login"
          variant="outlined"
          sx={{ color: '#fff', borderColor: alpha('#fff', 0.4), '&:hover': { borderColor: '#fff', bgcolor: alpha('#fff', 0.06) } }}
        >
          Sign in
        </Button>
      </Box>
      <Box component="main" sx={{ px: { xs: 2, md: 4 }, py: { xs: 3, md: 5 }, maxWidth: 1180, mx: 'auto' }}>
        <Outlet />
      </Box>
    </Box>
  )
}

/** Signed-in staff: a fixed sidebar on wide screens, an off-canvas one on phones. */
function StaffShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  if (!user) return null
  const items = [{ label: 'Dashboard', path: '/dashboard' }, ...navFor(user.role)]

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Phone top bar */}
      <Box
        className="no-print"
        sx={{
          display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1, height: 58, px: 1.5,
          bgcolor: INK, color: '#fff', position: 'sticky', top: 0, zIndex: 20,
        }}
      >
        <IconButton onClick={() => setOpen(true)} aria-label="Open menu" sx={{ color: 'inherit' }}>
          <MenuIcon />
        </IconButton>
        <Box component={RouterLink} to="/dashboard" sx={{ color: 'inherit', textDecoration: 'none' }}>
          <Logo />
        </Box>
      </Box>

      {open && (
        <Box
          className="no-print"
          onClick={() => setOpen(false)}
          sx={{ display: { md: 'none' }, position: 'fixed', inset: 0, bgcolor: alpha(INK, 0.5), zIndex: 29 }}
        />
      )}

      <Box
        component="nav"
        aria-label="Main"
        className="no-print"
        sx={{
          position: 'fixed', top: 0, bottom: 0, left: 0, width: SIDEBAR, zIndex: 30,
          bgcolor: INK, color: alpha('#fff', 0.78), display: 'flex', flexDirection: 'column', overflow: 'hidden',
          transform: { xs: open ? 'none' : `translateX(-${SIDEBAR + 8}px)`, md: 'none' },
          transition: 'transform 220ms ease',
        }}
      >
        <Guilloche
          size={420}
          petals={18}
          layers={5}
          color="#fff"
          opacity={0.07}
          style={{ position: 'absolute', left: -150, bottom: -160, pointerEvents: 'none' }}
        />
        <Box sx={{ display: 'flex', alignItems: 'center', height: 72, px: 2.5, color: '#fff' }}>
          <Box component={RouterLink} to="/dashboard" sx={{ color: 'inherit', textDecoration: 'none' }}>
            <Logo />
          </Box>
          <Box sx={{ flexGrow: 1 }} />
          <IconButton onClick={() => setOpen(false)} aria-label="Close menu" sx={{ display: { md: 'none' }, color: 'inherit' }}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Box component="ul" sx={{ listStyle: 'none', m: 0, px: 1.5, py: 1, display: 'grid', gap: 0.25, position: 'relative' }}>
          {items.map((n) => {
            const Icon = NAV_ICONS[n.path]
            return (
              <li key={n.path}>
                <Box
                  component={NavLink}
                  to={n.path}
                  onClick={() => setOpen(false)}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5, px: 1.5, py: 1.1, borderRadius: 2,
                    color: 'inherit', textDecoration: 'none', fontWeight: 550, fontSize: '0.95rem',
                    transition: 'background-color 120ms, color 120ms',
                    '&:hover': { bgcolor: alpha('#fff', 0.07), color: '#fff' },
                    '&.active': {
                      bgcolor: alpha(TEAL, 0.32), color: '#fff',
                      boxShadow: `inset 3px 0 0 ${'#5FD3C6'}`,
                    },
                  }}
                >
                  {Icon && <Icon />}
                  {n.label}
                </Box>
              </li>
            )
          })}
        </Box>

        <Box sx={{ flexGrow: 1 }} />
        <Box sx={{ m: 1.5, p: 1.5, borderRadius: 2, bgcolor: alpha('#fff', 0.06), position: 'relative' }}>
          <Typography sx={{ color: '#fff', fontWeight: 650, fontSize: '0.9rem' }}>{ROLE_LABEL[user.role] ?? user.role}</Typography>
          <Typography sx={{ fontSize: '0.8rem', opacity: 0.75, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={user.email}>
            {user.email}
          </Typography>
          <Button
            onClick={() => { logout(); navigate('/') }}
            startIcon={<LogoutIcon size={18} />}
            size="small"
            sx={{ mt: 1, ml: -1, color: alpha('#fff', 0.85), '&:hover': { color: '#fff', bgcolor: alpha('#fff', 0.08) } }}
          >
            Sign out
          </Button>
        </Box>
      </Box>

      <Box
        component="main"
        sx={{
          ml: { md: `${SIDEBAR}px` }, px: { xs: 2, sm: 3, md: 5 }, py: { xs: 3, md: 5 }, maxWidth: { md: 1240 },
          '@media print': { ml: 0, p: 0 },
        }}
      >
        <Outlet />
      </Box>
    </Box>
  )
}
