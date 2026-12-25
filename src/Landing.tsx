import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDown, Clock3, MapPin, Menu, MessageCircle, X } from 'lucide-react'
import './styles/landing.base.css'
import './styles/landing.mobile.css'
import './styles/landing.desktop.css'
import { crmApi } from './services/crmApi'
import type { Catalogo, Horario } from './types/wellfit'
import { BrandMark } from './components/ui/Primitives'
import ProgramCarousel from './components/landing/ProgramCarousel'
import {
  createMethodologyRail,
  refreshScrollTriggers,
  revealImageCurtains,
  revealMaskedHeadings,
  useGsapContext,
} from './lib/motion'
import { whatsappUrl } from './lib/format'

function AppLink({ href, onNavigate, className, children }: {
  href: string
  onNavigate: (path: string) => void
  className?: string
  children: ReactNode
}) {
  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        onNavigate(href)
      }}
    >
      {children}
    </a>
  )
}

const DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado']

function horarioDeHoy(horarios: Horario[], hoy = new Date()): string {
  const dia = DIAS[hoy.getDay()]
  const horario = horarios.find(({ dias }) => {
    const texto = dias.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    if (/todos los dias|diario/.test(texto)) return true
    const rango = texto.match(/(domingo|lunes|martes|miercoles|jueves|viernes|sabado)\s*(?:\ba\b|\bal\b|\bhasta\b|[-–])\s*(domingo|lunes|martes|miercoles|jueves|viernes|sabado)/)
    if (rango) {
      const inicio = DIAS.indexOf(rango[1])
      const fin = DIAS.indexOf(rango[2])
      return inicio <= fin ? hoy.getDay() >= inicio && hoy.getDay() <= fin : hoy.getDay() >= inicio || hoy.getDay() <= fin
    }
    return texto.includes(dia)
  })
  return horario ? `Abierto hoy · ${horario.hora_apertura}–${horario.hora_cierre}` : 'Horario por confirmar'
}

export default function LandingPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [catalogo, setCatalogo] = useState<Catalogo | null>(null)
  const [error, setError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const pageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.title = 'WellFiT Huancayo'
    const controller = new AbortController()
    crmApi.catalogo()
      .then((data) => setCatalogo(data))
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : 'No se pudo cargar el catálogo.'))
    return () => controller.abort()
  }, [])

  useGsapContext(pageRef, () => {
    revealImageCurtains(pageRef.current)
    revealMaskedHeadings(pageRef.current)
    createMethodologyRail(pageRef.current)
  }, [])

  useEffect(() => {
    if (!catalogo) return
    const id = requestAnimationFrame(() => refreshScrollTriggers())
    return () => cancelAnimationFrame(id)
  }, [catalogo])

  const whatsapp = catalogo?.negocio.whatsapp || '51957548880'
  const direccion = catalogo?.negocio.direccion || 'Jr. Cusco 107, Huancayo'

  return (
    <div className="wf-site" ref={pageRef}>
      <header className="wf-nav">
        <a className="wf-brand" href="/" onClick={(event) => { event.preventDefault(); onNavigate('/') }}>
          <BrandMark />
          <span><strong>WELLFiT</strong><small>CLINICAL TRAINER</small></span>
        </a>
        <nav className={menuOpen ? 'wf-nav__links is-open' : 'wf-nav__links'} aria-label="Navegación principal">
          <a href="#metodologia" onClick={() => setMenuOpen(false)}>Método</a>
          <a href="#programas" onClick={() => setMenuOpen(false)}>Programas</a>
          <a href="#programa-desafio27" onClick={() => setMenuOpen(false)}>Desafío 27</a>
          <a href="#horarios" onClick={() => setMenuOpen(false)}>Horarios</a>
          <AppLink href="/crm" onNavigate={(path) => { setMenuOpen(false); onNavigate(path) }} className="wf-nav__crm-mobile">Acceso CRM</AppLink>
        </nav>
        <AppLink href="/crm" onNavigate={onNavigate} className="wf-crm-link">Acceso CRM</AppLink>
        <a className="wf-nav__cta" href={whatsappUrl(whatsapp, 'Hola Sofía, vengo de la web y quiero reservar una visita a WellFiT.')} target="_blank" rel="noreferrer"><span>Reservar visita</span></a>
        <button className="wf-menu" type="button" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      <main>
        <section className="wf-hero">
          <div className="wf-hero__copy">
            <div className="wf-pill">
              <span className="sq" />
              <span>{catalogo ? horarioDeHoy(catalogo.horarios) : 'Consulta nuestros horarios'}</span>
              <span aria-hidden="true">·</span>
              <span>{direccion}</span>
            </div>
            <h1 className="disp">ENTRENA TU CUERPO,<br />MENTE, EMOCIÓN<br />Y ESPÍRITU.</h1>
            <p>WellFiT · Clinical Trainer. Evaluación física, entrenadores a tu lado y atención inmediata con Sofía por WhatsApp.</p>
            <div className="wf-hero__actions">
              <a className="wf-button wf-button--orange" href={whatsappUrl(whatsapp, 'Hola Sofía, vengo de la web y quiero información sobre los planes de WellFiT.')} target="_blank" rel="noreferrer"><span>Hablar con Sofía por WhatsApp</span><MessageCircle size={17} /></a>
              <a className="wf-button wf-button--ghost" href="#programas">Explorar programas <ArrowDown size={17} /></a>
            </div>
          </div>
          <div className="wf-glass-cards">
            {[
              ['ACTIVA', '24/7'],
              ['RETO CON RETORNO', '27/30'],
              ['RESPUESTA SOFÍA', '< 5 s'],
              ['PROGRAMAS', '4'],
              ['HUANCAYO', 'Jr. Cusco 107'],
            ].map(([label, value]) => (
              <div className="wf-glass-card" key={label}><small>{label}</small><strong className="mono">{value}</strong></div>
            ))}
          </div>
        </section>

        <section className="wf-method" id="metodologia">
          <div>
            <span className="wf-eyebrow">Metodología WellFiT</span>
            <h2 data-mask>Un proceso para avanzar</h2>
            <div className="wf-method-rail" data-method-rail>
              <span className="wf-method-rail__track" aria-hidden="true"><i data-method-progress /></span>
              {[
                ['01', 'Adaptación', 'Técnica, nutrición, sueño y hábito (1RM).'],
                ['02', 'Volumen', 'Hipertrofia sarcoplasmática y fuerza base.'],
                ['03', 'Densidad muscular', 'Trabajo neural e hipertrofia sarcomérica.'],
                ['04', 'Definición', 'Menos grasa corporal, nutrición y forma.'],
              ].map(([number, title, copy]) => (
                <article key={number} data-method-step>
                  <span className="wf-method-rail__number mono">{number}</span>
                  <strong>{title}</strong>
                  <small>{copy}</small>
                </article>
              ))}
            </div>
          </div>
          <div className="wf-method-photo" data-reveal>
            <img src="/media/sala-activa.webp" alt="Espacio de entrenamiento" loading="lazy" />
          </div>
        </section>

        <section className="wf-programs" id="programas">
          <div className="wf-section-heading">
            <span>Programas</span>
            <h2 data-mask>Encuentra tu modalidad</h2>
          </div>
          {error && <p className="wf-catalog-error" role="alert">{error}</p>}
          <ProgramCarousel planes={catalogo?.planes || []} whatsapp={whatsapp} />
        </section>
      </main>

      <footer className="wf-footer" id="horarios">
        <div>
          <BrandMark compact />
          <strong>WellFiT Huancayo</strong>
        </div>
        <span><MapPin size={15} /> {direccion}</span>
        <span><Clock3 size={15} /> {catalogo?.horarios.map((horario) => `${horario.dias}: ${horario.hora_apertura}–${horario.hora_cierre}`).join(' · ') || 'Horarios disponibles'}</span>
      </footer>
    </div>
  )
}
