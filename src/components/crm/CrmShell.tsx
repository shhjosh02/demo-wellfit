import { useEffect, useRef, useState, type ReactNode } from 'react'
import { LayoutDashboard, LogOut, RefreshCw, Search, Users, CalendarDays, Dumbbell } from 'lucide-react'
import gsap from 'gsap'
import { BrandMark } from '../ui/Primitives'
import type { DashboardData, Usuario } from '../../types/wellfit'
import { revealMountMask, useGsapContext } from '../../lib/motion'
import '../../styles/crm.css'

type View = 'resumen' | 'socios' | 'visitas' | 'planes'

const NAV = [
  { id: 'resumen' as const, label: 'Resumen', icon: LayoutDashboard },
  { id: 'socios' as const, label: 'Socios', icon: Users },
  { id: 'visitas' as const, label: 'Visitas', icon: CalendarDays },
  { id: 'planes' as const, label: 'Planes', icon: Dumbbell },
]

export default function CrmShell({
  usuario,
  data,
  loading,
  error,
  refresh,
  logout,
  children,
}: {
  usuario: Usuario
  data: DashboardData | null
  loading: boolean
  error: string
  refresh: () => Promise<void>
  logout: () => void
  children: (props: { view: View; data: DashboardData | null; refresh: () => Promise<void>; search: string }) => ReactNode
}) {
  const [view, setView] = useState<View>('resumen')
  const [search, setSearch] = useState('')
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('wellfit-theme') as 'light' | 'dark') || 'light')
  const pillRef = useRef<HTMLSpanElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const topbarRef = useRef<HTMLElement>(null)

  useGsapContext(topbarRef, () => revealMountMask(topbarRef.current), [view])

  useEffect(() => {
    document.documentElement.toggleAttribute('data-theme', theme === 'dark')
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark')
    localStorage.setItem('wellfit-theme', theme)
  }, [theme])

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        document.querySelector<HTMLInputElement>('[data-crm-search]')?.focus()
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [])

  const movePill = (button: HTMLButtonElement) => {
    if (!pillRef.current || !navRef.current) return
    gsap.to(pillRef.current, {
      y: button.offsetTop,
      height: button.offsetHeight,
      duration: 0.38,
      ease: 'power3.out',
    })
  }

  const selectView = (next: View) => {
    setView(next)
  }

  return (
    <div className="crm-shell">
      <aside className="crm-sidebar">
        <div className="crm-sidebar-brand"><BrandMark compact /><span><strong>WELLFIT</strong><small>CRM HUANCAYO</small></span></div>
        <nav className="crm-nav" ref={navRef}>
          <span className="crm-nav-pill" ref={pillRef} />
          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={view === id ? 'is-active' : ''}
              type="button"
              onClick={(event) => { selectView(id); movePill(event.currentTarget) }}
            >
              <Icon size={17} /> {label}
            </button>
          ))}
        </nav>
        <div className="crm-user"><span className="sq" /><div><strong>{usuario.email}</strong><small>Administrador</small></div></div>
      </aside>

      <main className="crm-main">
        <header className="crm-topbar" ref={topbarRef}>
          <h1 data-mask-mount>{NAV.find((item) => item.id === view)?.label}</h1>
          <label className="crm-search">
            <Search size={15} />
            <input data-crm-search value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar" />
            <kbd>⌘K</kbd>
          </label>
          <button type="button" className="crm-icon-button" onClick={() => void refresh()} aria-label="Actualizar datos"><RefreshCw size={16} /></button>
          <button type="button" className="theme-switch" onClick={() => setTheme((value) => value === 'light' ? 'dark' : 'light')} aria-label="Cambiar tema">
            Claro <span className={theme === 'dark' ? 'is-dark' : ''} /> Oscuro
          </button>
          <button type="button" className="crm-logout" onClick={logout}><LogOut size={16} /><span>Cerrar</span></button>
        </header>

        {loading && <div className="crm-loading">Cargando datos…</div>}
        {error && <div className="crm-error" role="alert">{error}</div>}
        {!loading && data && children({ view, data, refresh, search })}
      </main>

      <nav className="crm-mobile-nav" aria-label="Navegación CRM">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button className={view === id ? 'is-active' : ''} type="button" key={id} onClick={() => selectView(id)}>
            <Icon size={18} /><span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
