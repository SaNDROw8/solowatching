import { BookOpen, ChartColumn, Heart, LayoutDashboard, Library, Settings, type LucideIcon } from 'lucide-react'

export type PageId = 'dashboard' | 'library' | 'favorites' | 'reading' | 'statistics' | 'settings'

export interface NavItem {
  id: PageId
  path: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', path: '/', icon: LayoutDashboard },
  { id: 'library', path: '/library', icon: Library },
  { id: 'favorites', path: '/favorites', icon: Heart },
  { id: 'reading', path: '/reading', icon: BookOpen },
  { id: 'statistics', path: '/statistics', icon: ChartColumn },
  { id: 'settings', path: '/settings', icon: Settings },
]

export function findNavItem(pathname: string): NavItem {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  return NAV_ITEMS.find((item) => item.path === normalized) ?? NAV_ITEMS[0]
}
