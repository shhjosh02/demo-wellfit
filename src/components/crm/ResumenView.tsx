import { useEffect, useRef, type CSSProperties } from 'react'
import type { DashboardData } from '../../types/wellfit'
import { animateBars, animateCountUp, revealMaskedHeadings, revealMountMask, useGsapContext } from '../../lib/motion'
import { ETAPAS } from '../../types/wellfit'

export default function ResumenView({ data }: { data: DashboardData }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const matriculados = data.conteos.matriculado ?? 0
  const visitas = data.visitas.filter((visita) => visita.estado === 'agendada').length
  const conversion = data.conteos.socios ? Math.round((matriculados / data.conteos.socios) * 100) : 0
  const hour = new Date().getHours()
  const saludo = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches'

  useGsapContext(rootRef, () => revealMountMask(rootRef.current), [])

  useGsapContext(rootRef, () => {
    animateBars(rootRef.current)
    revealMaskedHeadings(rootRef.current)
  }, [data])

  useEffect(() => {
    if (rootRef.current) {
      rootRef.current.querySelectorAll<HTMLElement>('[data-count]').forEach((element) => {
        const value = Number(element.dataset.count || 0)
        animateCountUp(rootRef.current, `[data-count="${value}"]`, { to: value })
      })
    }
  }, [data])

  const weekValues = [0, 1, 2, 3, 4, 5, 6].map((daysAgo) => {
    const date = new Date()
    date.setDate(date.getDate() - daysAgo)
    const key = date.toISOString().slice(0, 10)
    return data.socios.filter((socio) => socio.ultima_interaccion?.slice(0, 10) === key).length
  }).reverse()

  return (
    <div ref={rootRef} className="crm-view crm-resumen">
      <section className="crm-band">
        <h2 data-mask-mount>{saludo}, equipo.</h2>
        <div className="crm-kpis">
          {[
            ['Leads totales', data.conteos.socios ?? 0],
            ['Atendidos hoy', data.conteos.socios_hoy ?? 0],
            ['Visitas agendadas', visitas],
            ['Matriculados', matriculados],
          ].map(([label, value]) => (
            <div key={String(label)}><small>{label}</small><b className="num" data-count={value}>{value}</b></div>
          ))}
        </div>
      </section>

      <div className="crm-content crm-resumen-grid">
        <section>
          <h3>Esta semana <span>versus última semana</span></h3>
          <div className="crm-chart">
            {weekValues.map((value, index) => (
              <div key={index}>
                <i className="crm-chart__solid" data-bar data-value={Math.min(100, value * 20)} style={{ height: `${Math.max(8, value * 20)}%` }} />
                <i className="crm-chart__hatch" style={{ height: `${Math.max(8, (index * 3 + 8) % 70)}%` }} />
              </div>
            ))}
          </div>
          <div className="crm-chart-labels">{['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((label) => <span key={label}>{label}</span>)}</div>
        </section>

        <section>
          <h3>Conversión</h3>
          <div className="crm-gauge">
            <svg viewBox="0 0 240 124" aria-label={`${conversion}% de conversión`}>
              {Array.from({ length: 44 }, (_, index) => {
                const angle = Math.PI * (1 - index / 43)
                const x1 = 120 + 82 * Math.cos(angle)
                const y1 = 118 - 82 * Math.sin(angle)
                const x2 = 120 + 106 * Math.cos(angle)
                const y2 = 118 - 106 * Math.sin(angle)
                return <line key={index} className={index < Math.round(conversion / 100 * 44) ? 'is-on' : ''} x1={x1} y1={y1} x2={x2} y2={y2} />
              })}
            </svg>
            <div><strong className="num">{conversion}%</strong><small>leads matriculados</small></div>
          </div>
        </section>

        <section>
          <h3>Embudo</h3>
          <div className="crm-funnel">
            {ETAPAS.map((etapa) => {
              const count = data.conteos[etapa.id] ?? 0
              const max = Math.max(1, ...ETAPAS.map((item) => data.conteos[item.id] ?? 0))
              return (
                <div className="crm-funnel-row" key={etapa.id}>
                  <span><i className="sq" style={{ '--c': `var(--st-${etapa.id})` } as CSSProperties} />{etapa.label}</span>
                  <div><i data-bar data-value={count / max * 100} style={{ width: `${count / max * 100}%`, background: `var(--st-${etapa.id})` }} /></div>
                  <b className="num">{count}</b>
                </div>
              )
            })}
          </div>
        </section>

        <section>
          <h3>Visitas próximas</h3>
          <div className="crm-agenda">
            {data.visitas.filter((visita) => visita.estado === 'agendada').slice(0, 8).map((visita) => (
              <div key={visita.id}><b className="num">{visita.hora_texto}</b><span>{visita.nombre || 'Socio pendiente'}</span></div>
            ))}
            {!data.visitas.some((visita) => visita.estado === 'agendada') && <p>Sin visitas agendadas.</p>}
          </div>
          <h3>Horarios</h3>
          <div className="crm-hours">
            {data.horarios.map((horario) => <div key={horario.id}><span>{horario.dias}</span><b className="mono">{horario.hora_apertura}–{horario.hora_cierre}</b></div>)}
          </div>
        </section>
      </div>
    </div>
  )
}
