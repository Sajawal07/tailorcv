import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Wand2, History, Settings, Sparkles } from 'lucide-react'

const links = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tailor', icon: Wand2, label: 'Tailor' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-64 glass border-r border-text-secondary/10 min-h-screen pt-20">
      <div className="px-6 py-4 border-b border-text-secondary/10">
        <div className="flex items-center gap-2">
          <Sparkles className="text-primary" size={20} />
          <span className="font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            TailorCV
          </span>
        </div>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-primary/20 text-primary border border-primary/30'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface/50'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

/** Mobile bottom navigation */
export function MobileNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 glass border-t border-text-secondary/10 z-40">
      <div className="flex justify-around py-2">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-2 text-xs transition-colors ${
                isActive ? 'text-primary' : 'text-text-secondary'
              }`
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
