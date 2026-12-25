import { useCallback, useEffect, useState } from 'react'
import LandingPage from './Landing'
import LoginView from './components/crm/LoginView'
import CrmShell from './components/crm/CrmShell'
import ResumenView from './components/crm/ResumenView'
import SociosView from './components/crm/SociosView'
import VisitasView from './components/crm/VisitasView'
import PlanesView from './components/crm/PlanesView'
import { crmApi } from './services/crmApi'
import type { DashboardData, Usuario } from './types/wellfit'

export default function App() {
  const [ruta, setRuta] = useState(window.location.pathname)

  useEffect(() => {
    const sincronizarRuta = () => setRuta(window.location.pathname)
    window.addEventListener('popstate', sincronizarRuta)
    return () => window.removeEventListener('popstate', sincronizarRuta)
  }, [])

  const navegar = useCallback((destino: string) => {
    if (window.location.pathname === destino) return
    window.history.pushState(null, '', destino)
    setRuta(destino)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const rutaNormalizada = ruta.replace(/\/+$/u, '') || '/'
  return rutaNormalizada === '/crm'
    ? <CRMRoute onNavigate={navegar} />
    : <LandingPage onNavigate={navegar} />
}

function CRMRoute({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [validando, setValidando] = useState(true)
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    document.title = 'WellFiT CRM'
    let activo = true
    crmApi.me()
      .then(({ usuario: autenticado }) => {
        if (activo) setUsuario(autenticado)
      })
      .catch(() => {
        if (activo) setUsuario(null)
      })
      .finally(() => {
        if (activo) setValidando(false)
      })
    return () => { activo = false }
  }, [])

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await crmApi.dashboard())
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudieron cargar los datos del CRM.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (usuario) void refresh()
  }, [usuario, refresh])

  const logout = async () => {
    try {
      await crmApi.logout()
    } finally {
      setUsuario(null)
      setData(null)
    }
  }

  if (validando) return <main className="crm-loading-screen">Verificando sesión…</main>
  if (!usuario) return <LoginView onNavigate={onNavigate} onAuthenticated={setUsuario} />

  return (
    <CrmShell
      usuario={usuario}
      data={data}
      loading={loading}
      error={error}
      refresh={refresh}
      logout={() => void logout()}
    >
      {({ view, data: viewData, refresh: refreshView, search }) => {
        if (!viewData) return null
        if (view === 'socios') return <SociosView data={viewData} refresh={refreshView} search={search} />
        if (view === 'visitas') return <VisitasView data={viewData} refresh={refreshView} />
        if (view === 'planes') return <PlanesView data={viewData} refresh={refreshView} />
        return <ResumenView data={viewData} />
      }}
    </CrmShell>
  )
}
