import {
  ChartColumn,
  Film,
  Heart,
  LayoutDashboard,
  Library,
  Settings,
  Sparkles,
  Tv,
  type LucideIcon,
} from 'lucide-react'

export type PageId =
  | 'dashboard'
  | 'library'
  | 'movies'
  | 'series'
  | 'anime'
  | 'favorites'
  | 'statistics'
  | 'settings'

export interface NavItem {
  id: PageId
  label: string
  path: string
  icon: LucideIcon
  /** Short line shown under the page heading */
  description: string
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', path: '/', icon: LayoutDashboard, description: 'An overview of everything you watch.' },
  { id: 'library', label: 'My Library', path: '/library', icon: Library, description: 'Every title you track, in one place.' },
  { id: 'movies', label: 'Movies', path: '/movies', icon: Film, description: 'Films you have watched or plan to watch.' },
  { id: 'series', label: 'TV Series', path: '/series', icon: Tv, description: 'Shows, seasons, and episodes you follow.' },
  { id: 'anime', label: 'Anime', path: '/anime', icon: Sparkles, description: 'Series and films from your anime watchlist.' },
  { id: 'favorites', label: 'Favorites', path: '/favorites', icon: Heart, description: 'The titles you love most.' },
  { id: 'statistics', label: 'Statistics', path: '/statistics', icon: ChartColumn, description: 'Insights into your watching habits.' },
  { id: 'settings', label: 'Settings', path: '/settings', icon: Settings, description: 'Preferences for your SoloWatching app.' },
]

export function findNavItem(pathname: string): NavItem {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  return NAV_ITEMS.find((item) => item.path === normalized) ?? NAV_ITEMS[0]
}
