import { Box, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import type { ReactNode } from 'react'
import { NAV_ITEMS } from '../nav'
import { TEAL } from '../theme'
import { NAV_ICONS } from './navIcons'

/** Page title with the page's icon and its one-line description from the nav, plus optional actions on the right. */
export function PageHeader({ path, title, subtitle, children }: { path: string; title?: string; subtitle?: ReactNode; children?: ReactNode }) {
  const item = NAV_ITEMS.find((n) => n.path === path)
  const Icon = NAV_ICONS[path]
  return (
    <Box sx={{ display: 'flex', gap: 2, alignItems: { sm: 'center' }, flexDirection: { xs: 'column', sm: 'row' } }}>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexGrow: 1, minWidth: 0 }}>
        {Icon && (
          <Box aria-hidden="true" sx={{ width: 52, height: 52, flexShrink: 0, borderRadius: 3, display: 'grid', placeItems: 'center', bgcolor: alpha(TEAL, 0.1), color: TEAL }}>
            <Icon size={26} />
          </Box>
        )}
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h4" component="h1">{title ?? item?.label}</Typography>
          {(subtitle ?? item?.description) && <Typography color="text.secondary">{subtitle ?? item?.description}</Typography>}
        </Box>
      </Box>
      {children}
    </Box>
  )
}
