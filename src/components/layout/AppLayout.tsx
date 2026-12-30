
import {
  Activity,
  BookOpen,
  CircuitBoard,
  ClipboardList,
  Component,
  Home,
  Search,
  Zap,
} from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'

const navigation = [
  { label: 'Overview', path: '/', icon: Home, end: true },
  { label: 'Calculators', path: '/calculators', icon: Activity },
  { label: 'Circuit Builder', path: '/builder', icon: CircuitBoard },
  { label: 'Components', path: '/components', icon: Component },
  { label: 'Project notebook', path: '/notebook', icon: BookOpen },
  { label: 'Bill of materials', path: '/materials', icon: ClipboardList },
]

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-accent)] text-white shadow-lg shadow-orange-950/30">
        <CircuitBoard size={23} strokeWidth={2.1} />
      </div>

      <div>
        <p className="text-base font-bold tracking-tight text-white">
          CircuitBench
        </p>
        <p className="text-xs text-slate-300">
          Electronics workbench
        </p>
      </div>
    </div>
  )
}

function NavigationLinks({ mobile = false }: { mobile?: boolean }) {
  return (
    <nav
      aria-label={mobile ? 'Mobile navigation' : 'Main navigation'}
      className={
        mobile
          ? 'flex gap-2 overflow-x-auto px-4 py-3'
          : 'flex-1 space-y-1 px-3 py-6'
      }
    >
      {!mobile && (
        <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
          Workspace
        </p>
      )}

      {navigation.map(({ label, path, icon: Icon, end }) => (
        <NavLink
          key={path}
          to={path}
          end={end}
          className={({ isActive }) =>
            mobile
              ? `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              : `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border border-white/10 bg-white/10 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
          }
        >
          <Icon size={18} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text)]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/10 bg-[var(--color-sidebar)] lg:flex">
        <div className="flex h-20 items-center border-b border-white/10 px-6">
          <Brand />
        </div>

        <NavigationLinks />

        <div className="border-t border-white/10 p-5">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Zap size={14} className="text-[var(--color-accent)]" />
            <span>Built for curious engineers</span>
          </div>
          <p className="mt-3 text-[11px] text-slate-500">
            CircuitBench · Version 0.1
          </p>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="relative z-10 border-b border-[var(--color-border)] bg-[#1d2229]">
          <div className="flex h-[72px] items-center justify-between px-5 md:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-accent)] text-white">
                <CircuitBoard size={20} />
              </div>
              <span className="text-sm font-bold">CircuitBench</span>
            </div>

            <div className="hidden lg:block">
              <p className="text-sm font-semibold">
                Engineering workspace
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                Design, calculate, and document.
              </p>
            </div>

            <div className="ml-auto flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-xs text-[var(--color-muted)] sm:flex">
                <Search size={14} />
                <span>Search workspace</span>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[var(--color-sidebar)] text-xs font-bold text-white">
                CB
              </div>
            </div>
          </div>

          <div className="border-t border-white/5 lg:hidden">
            <NavigationLinks mobile />
          </div>
        </header>

        <main className="relative z-0 mx-auto w-full max-w-[1440px] px-5 py-8 md:px-8 md:py-10 xl:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
