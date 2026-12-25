import { useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { BrandMark } from '../ui/Primitives'
import { crmApi } from '../../services/crmApi'
import type { Usuario } from '../../types/wellfit'
import { revealMountMask, useGsapContext } from '../../lib/motion'
import '../../styles/login.css'

export default function LoginView({
  onNavigate,
  onAuthenticated,
}: {
  onNavigate: (path: string) => void
  onAuthenticated: (usuario: Usuario) => void
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const rootRef = useRef<HTMLElement>(null)

  useGsapContext(rootRef, () => revealMountMask(rootRef.current), [])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { usuario } = await crmApi.login(email, password)
      onAuthenticated(usuario)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo iniciar sesión.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-view" ref={rootRef}>
      <aside className="login-visual">
        <button className="login-visual__back" type="button" onClick={() => onNavigate('/')}>
          <ArrowLeft size={16} /> Volver al sitio
        </button>
        <div className="login-badge"><span className="sq" /> <span className="login-badge__desktop">Asistente IA Sofía · 24/7</span><span className="login-badge__mobile">Sofía IA · 24/7</span></div>
        <div className="login-visual__copy">
          <h2 data-mask-mount>Cada conversación puede ser <em>un comienzo.</em></h2>
          <p>Atención inmediata para orientar a cada persona desde el primer contacto.</p>
        </div>
        <div className="login-visual__mobile-brand"><BrandMark compact /><strong>WellFiT Huancayo</strong></div>
        <div className="login-stats">
          <span><strong>24/7</strong><small>Atención inteligente</small></span>
          <span><strong>3 pasos</strong><small>Anuncio a matrícula</small></span>
          <span><strong>+1 meta</strong><small>Cada día cuenta</small></span>
        </div>
      </aside>
      <section className="login-form">
        <header className="login-form__top">
          <a className="login-brand" href="/" onClick={(event) => { event.preventDefault(); onNavigate('/') }}>
            <BrandMark compact />
            <span><strong>WellFiT</strong><small>GIMNASIO · HUANCAYO</small></span>
          </a>
          <button className="login-back" type="button" onClick={() => onNavigate('/')}>
            <ArrowLeft size={16} /> Volver al sitio
          </button>
        </header>
        <div className="login-form__content">
          <span className="login-kicker">ACCESO ADMINISTRADOR</span>
          <h1 data-mask-mount>Tu equipo,<br /><em>en movimiento.</em></h1>
          <p className="login-form__intro">Gestiona socios, visitas y planes de WellFiT desde un solo lugar.</p>
          <form onSubmit={submit}>
            <label htmlFor="login-email">Correo electrónico</label>
            <input id="login-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
            <label htmlFor="login-password">Contraseña</label>
            <div className="login-password">
              <input id="login-password" type={visible ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
              <button type="button" aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setVisible((value) => !value)}>
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {error && <p className="login-error" role="alert">{error}</p>}
            <button className="login-submit" type="submit" disabled={loading}>
              {loading ? 'Ingresando…' : 'Ingresar al CRM →'} {loading && <ArrowRight size={17} />}
            </button>
          </form>
          <small className="login-copyright">© 2026 WellFiT Huancayo</small>
        </div>
      </section>
    </main>
  )
}
