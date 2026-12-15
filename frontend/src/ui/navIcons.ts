import type { ReactElement } from 'react'
import { BellIcon, BoxIcon, ChartIcon, FileIcon, GearIcon, HomeIcon, ScanIcon, ShieldIcon, type IconProps } from './icons'

/** Map from nav path to icon, so the sidebar and dashboard stay in step. */
export const NAV_ICONS: Record<string, (p: IconProps) => ReactElement> = {
  '/dashboard': HomeIcon,
  '/products': BoxIcon,
  '/scan': ScanIcon,
  '/verify': ShieldIcon,
  '/alerts': BellIcon,
  '/analytics': ChartIcon,
  '/reports': FileIcon,
  '/admin': GearIcon,
}
