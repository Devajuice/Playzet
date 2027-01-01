import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  CalendarDays,
  ChevronDown,
  CircleDot,
  Flag,
  Gauge,
  Home,
  Menu,
  Moon,
  Newspaper,
  PlayCircle,
  Radio,
  Settings2,
  Sun,
  Trophy,
  TvMinimalPlay,
  Users,
  X,
} from 'lucide-react'
import { useSession } from '../context/SessionContext'
import { useTheme } from '../context/ThemeContext'
import { getSessionMeta } from '../data/sessions'
import { cn } from '../lib/cn'
import SettingsPanel from './SettingsPanel'

interface NavItem {
  to: string
  label: string
  description?: string
  icon: typeof Home
}

interface NavGroup {
  id: string
  label: string
  icon: typeof Home
  items: NavItem[]
}

const F1_GROUP: NavGroup = {
  id: 'f1',
  label: 'Formula 1',
  icon: Flag,
  items: [
    { to: '/f1', label: 'F1 Hub', description: 'Live sessions & overview', icon: Radio },
    { to: '/calendar', label: 'Calendar', description: 'Full season schedule', icon: CalendarDays },
    { to: '/standings', label: 'Standings', description: 'Championship tables', icon: Trophy },
    { to: '/results', label: 'Race Result', description: 'Finishing order', icon: Flag },
    { to: '/qualifying', label: 'Qualifying', description: 'Q1 / Q2 / Q3', icon: Gauge },
    { to: '/grid', label: 'Starting Grid', description: 'Grid formation', icon: Users },
    { to: '/highlights', label: 'Highlights', description: 'Official F1 videos', icon: TvMinimalPlay },
    { to: '/news', label: 'News', description: 'Latest headlines', icon: Newspaper },
  ],
}

const MOBILE_TABS: NavItem[] = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/football', label: 'Football', icon: CircleDot },
  { to: '/cricket', label: 'Cricket', icon: Trophy },
  { to: '/f1', label: 'F1', icon: Flag },
]

export default function Header() {
  const location = useLocation()
  const { live } = useSession()
  const { theme, toggle } = useTheme()
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    setOpenGroup(null)
    setMobileMenuOpen(false)
  }, [location.pathname])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  const scheduleClose = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpenGroup(null), 140)
  }
  const cancelClose = () => clearTimeout(closeTimer.current)

  const liveMeta = live ? getSessionMeta(live.session_name, live.session_type) : null
  const isLive = Boolean(live && liveMeta)

  const isF1Path = location.pathname === '/f1' || ['/calendar','/standings','/results','/qualifying','/grid','/schedule','/drivers','/highlights','/news'].some((p) => location.pathname.startsWith(p))

  return (
    <>
      <div className="h-[72px]" />

      <header className="fixed inset-x-0 top-0 z-60 border-b border-line/10 bg-ink-900/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
          <Link to="/home" className="group flex min-w-0 shrink-0 items-center gap-2.5 sm:gap-3" aria-label="Playzet home">
            <span className="relative flex size-8 items-center justify-center rounded-md bg-f1-red text-[10px] font-black tracking-[-0.03em] text-ink-950 shadow-[0_0_0_1px_rgb(255_255_255/0.12)_inset,0_10px_24px_-12px_var(--pal-f1-red)]">
              PZ
            </span>
            <span className="hidden min-w-0 flex-col leading-none xs:flex sm:flex">
              <span className="font-display text-[18px] font-black tracking-[-0.05em] text-mist-50 sm:text-[20px]">Playzet</span>
              <span className="mt-1 hidden font-mono text-[9px] tracking-[0.18em] text-mist-500 uppercase sm:block">Stream every sport</span>
            </span>
          </Link>

          {isLive && (
            <Link
              to="/stream"
              className="hidden items-center gap-2 rounded-full border border-live/30 bg-live/12 px-3 py-1.5 text-live transition-all hover:border-live/50 hover:bg-live/16 lg:flex"
            >
              <span className="relative flex size-1.5 shrink-0">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-live opacity-70" />
                <span className="relative inline-flex size-1.5 rounded-full bg-live" />
              </span>
              <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                F1 {liveMeta!.label} live
              </span>
            </Link>
          )}

          <nav className="ml-1 hidden items-center gap-1 lg:flex">
            <NavLink
              to="/home"
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-2 rounded-full px-3 py-2 text-[12px] font-semibold tracking-[0.04em] uppercase transition-colors',
                  isActive ? 'bg-veil/8 text-mist-50' : 'text-mist-400 hover:text-mist-50',
                )
              }
            >
              <Home className="size-3.5" />
              Home
            </NavLink>
            <NavLink
              to="/football"
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-2 rounded-full px-3 py-2 text-[12px] font-semibold tracking-[0.04em] uppercase transition-colors',
                  isActive ? 'bg-veil/8 text-mist-50' : 'text-mist-400 hover:text-mist-50',
                )
              }
            >
              <CircleDot className="size-3.5" />
              Football
            </NavLink>
            <NavLink
              to="/cricket"
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-2 rounded-full px-3 py-2 text-[12px] font-semibold tracking-[0.04em] uppercase transition-colors',
                  isActive ? 'bg-veil/8 text-mist-50' : 'text-mist-400 hover:text-mist-50',
                )
              }
            >
              <Trophy className="size-3.5" />
              Cricket
            </NavLink>
            <NavLink
              to="/live"
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-2 rounded-full px-3 py-2 text-[12px] font-semibold tracking-[0.04em] uppercase transition-colors',
                  isActive ? 'bg-veil/8 text-mist-50' : 'text-mist-400 hover:text-mist-50',
                )
              }
            >
              <Radio className="size-3.5" />
              Live
            </NavLink>

            <div
              className="relative"
              onMouseEnter={() => { cancelClose(); setOpenGroup('f1') }}
              onMouseLeave={scheduleClose}
            >
              <button
                type="button"
                aria-expanded={openGroup === 'f1'}
                aria-haspopup="true"
                onClick={() => setOpenGroup(openGroup === 'f1' ? null : 'f1')}
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-semibold tracking-[0.04em] uppercase transition-colors',
                  isF1Path || openGroup === 'f1' ? 'bg-veil/8 text-mist-50' : 'text-mist-400 hover:text-mist-50',
                )}
              >
                <Flag className="size-3.5" />
                Formula 1
                <ChevronDown aria-hidden className={cn('size-3.5 text-mist-500 transition-transform duration-200', openGroup === 'f1' && 'rotate-180')} />
              </button>

              {openGroup === 'f1' && (
                <div className="absolute left-0 top-full z-50 w-72 pt-3">
                  <div className="overflow-hidden rounded-xl border border-line/12 bg-ink-850/95 p-2 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.9)] backdrop-blur-xl">
                    <p className="px-3 pb-2 pt-1 font-mono text-[9.5px] tracking-[0.16em] text-mist-500 uppercase">Formula 1</p>
                    {F1_GROUP.items.map((item) => {
                      const ItemIcon = item.icon
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          className={({ isActive }) =>
                            cn(
                              'flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors',
                              isActive ? 'bg-veil/8 text-mist-50' : 'text-mist-300 hover:bg-veil/5 hover:text-mist-50',
                            )
                          }
                        >
                          <ItemIcon className="mt-0.5 size-4 shrink-0 text-mist-400" />
                          <span className="min-w-0">
                            <span className="block text-[13px] font-semibold">{item.label}</span>
                            {item.description && <span className="mt-0.5 block text-[11px] text-mist-500">{item.description}</span>}
                          </span>
                        </NavLink>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line/12 text-mist-300 transition-colors hover:border-line/25 hover:text-mist-50 lg:hidden"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
            </button>
            <button
              type="button"
              onClick={toggle}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line/12 text-mist-300 transition-colors hover:border-line/25 hover:text-mist-50"
            >
              {theme === 'dark' ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="hidden h-10 items-center gap-2 rounded-full border border-line/12 px-3 text-[11px] font-semibold tracking-[0.08em] text-mist-300 uppercase transition-colors hover:border-line/25 hover:text-mist-50 sm:inline-flex"
            >
              <Settings2 className="size-4" />
              Display
            </button>

            <Link
              to="/stream"
              className={cn(
                'group inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[11px] font-semibold tracking-[0.08em] uppercase transition-all duration-200 sm:px-4',
                isLive
                  ? 'bg-live text-white shadow-[0_10px_30px_-14px_var(--pal-live)] hover:brightness-110'
                  : 'bg-mist-50 text-ink-950 hover:bg-mist-100',
              )}
            >
              <PlayCircle className={cn('size-4', isLive ? 'text-white' : 'text-ink-950')} />
              <span className="hidden sm:inline">{isLive ? 'Watch F1 live' : 'Watch live'}</span>
              <span className="sm:hidden">Watch</span>
            </Link>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-line/10 bg-ink-900/97 px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-4 backdrop-blur-xl lg:hidden">
            <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="px-2 pb-2 font-mono text-[9.5px] tracking-[0.16em] text-mist-500 uppercase">Sports</p>
                <MobileLink to="/home" icon={Home} label="Home" />
                <MobileLink to="/football" icon={CircleDot} label="Football" />
                <MobileLink to="/cricket" icon={Trophy} label="Cricket" />
                <MobileLink to="/live" icon={Radio} label="Live Sports" />
                <MobileLink to="/f1" icon={Flag} label="Formula 1" />
              </div>
              <div className="space-y-1">
                <p className="px-2 pb-2 font-mono text-[9.5px] tracking-[0.16em] text-mist-500 uppercase">Formula 1</p>
                {F1_GROUP.items.filter((i) => i.to !== '/f1').map((item) => (
                  <MobileLink key={item.to} to={item.to} icon={item.icon} label={item.label} />
                ))}
              </div>
            </div>
            <div className="mx-auto mt-4 max-w-7xl border-t border-line/10 pt-4">
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); setSettingsOpen(true); }}
                className="inline-flex items-center gap-2 rounded-full border border-line/12 px-4 py-2.5 text-[11px] font-semibold tracking-[0.08em] text-mist-300 uppercase"
              >
                <Settings2 className="size-4" />
                Display settings
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Mobile tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-line/10 bg-ink-900/92 backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
          {MOBILE_TABS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-[10px] font-medium transition-colors',
                    isActive ? 'bg-veil/8 text-mist-50' : 'text-mist-500 hover:text-mist-200',
                  )
                }
              >
                <Icon className="size-4.5" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </div>
      </nav>

      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  )
}

function MobileLink({ to, icon: Icon, label }: { to: string; icon: typeof Home; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors',
          isActive ? 'bg-veil/8 text-mist-50' : 'text-mist-300 hover:bg-veil/5 hover:text-mist-50',
        )
      }
    >
      <Icon className="size-4 text-mist-400" />
      {label}
    </NavLink>
  )
}
