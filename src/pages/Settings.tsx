import { Database, Info, Palette, type LucideIcon } from 'lucide-react'
import { Card } from '../components/ui/Card'

interface SettingRow {
  label: string
  description: string
  value: string
}

interface SettingGroup {
  title: string
  icon: LucideIcon
  rows: SettingRow[]
}

const GROUPS: SettingGroup[] = [
  {
    title: 'Appearance',
    icon: Palette,
    rows: [
      { label: 'Theme', description: 'SoloWatching uses a dark interface.', value: 'Dark' },
      { label: 'Accent color', description: 'Highlight color used across the app.', value: 'Violet' },
    ],
  },
  {
    title: 'Data & storage',
    icon: Database,
    rows: [
      { label: 'Storage location', description: 'Your library stays on this device, in your browser.', value: 'This browser' },
      { label: 'Import & export', description: 'Back up or move your library between devices.', value: 'Coming soon' },
    ],
  },
  {
    title: 'About',
    icon: Info,
    rows: [
      { label: 'Version', description: 'SoloWatching personal media tracker.', value: '0.1.0' },
      { label: 'Account', description: 'No sign-up needed — SoloWatching is just for you.', value: 'Not required' },
    ],
  },
]

export function Settings() {
  return (
    <div className="max-w-3xl space-y-6">
      {GROUPS.map(({ title, icon: Icon, rows }) => (
        <section key={title}>
          <h2 className="mb-2.5 flex items-center gap-2 px-1 font-display text-sm font-semibold text-ink">
            <Icon className="size-4 text-secondary" /> {title}
          </h2>
          <Card className="divide-y divide-white/[0.05] overflow-hidden">
            {rows.map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-white/[0.02]">
                <div>
                  <p className="text-sm font-medium text-ink">{row.label}</p>
                  <p className="mt-0.5 text-xs text-muted">{row.description}</p>
                </div>
                <span className="shrink-0 rounded-lg border border-white/[0.07] bg-sidebar px-3 py-1.5 text-xs font-medium text-muted">
                  {row.value}
                </span>
              </div>
            ))}
          </Card>
        </section>
      ))}
    </div>
  )
}
