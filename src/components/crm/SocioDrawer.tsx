import { useEffect, useState, type CSSProperties } from 'react'
import { X } from 'lucide-react'
import type { DashboardData, EstadoSocio, MensajeSocio, Socio } from '../../types/wellfit'
import { ETAPAS } from '../../types/wellfit'
import { crmApi } from '../../services/crmApi'
import { fechaCorta, horaLocalInput, iniciales, nombreVisible, whatsappUrl } from '../../lib/format'
import { StatusTag, ToastBar } from '../ui/Primitives'

export default function SocioDrawer({
  socio,
  data,
  onClose,
  refresh,
}: {
  socio: Socio
  data: DashboardData
  onClose: () => void
  refresh: () => Promise<void>
}) {
  const [stage, setStage] = useState(socio.estado_embudo)
  const [plan, setPlan] = useState(socio.plan_interes || '')
  const [contact, setContact] = useState(horaLocalInput(socio.proximo_contacto))
  const [notes, setNotes] = useState(socio.notas_asesor || '')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')
  const [undo, setUndo] = useState<null | (() => void)>(null)
  const [mensajes, setMensajes] = useState<MensajeSocio[]>([])
  const [cargandoChat, setCargandoChat] = useState(false)

  useEffect(() => {
    setStage(socio.estado_embudo)
    setPlan(socio.plan_interes || '')
    setContact(horaLocalInput(socio.proximo_contacto))
    setNotes(socio.notas_asesor || '')
  }, [socio])

  useEffect(() => {
    let activo = true
    setCargandoChat(true)
    crmApi.mensajesSocio(socio.id)
      .then((res) => { if (activo) setMensajes(res.mensajes) })
      .catch(() => { if (activo) setMensajes([]) })
      .finally(() => { if (activo) setCargandoChat(false) })
    return () => { activo = false }
  }, [socio.id])

  const update = async (payload: {
    estadoEmbudo?: EstadoSocio
    planInteres?: string | null
    proximoContacto?: string | null
    notasAsesor?: string | null
  }) => {
    setSaving(true)
    try {
      await crmApi.actualizarSocio(socio.id, payload)
      await refresh()
    } finally {
      setSaving(false)
    }
  }

  const changeStage = (next: EstadoSocio) => {
    const previous = stage
    setStage(next)
    void update({ estadoEmbudo: next }).then(() => {
      setToast('Etapa actualizada.')
      setUndo(() => () => {
        setStage(previous)
        void update({ estadoEmbudo: previous })
      })
    })
  }

  const recordatorio = async () => {
    setSaving(true)
    try {
      const result = await crmApi.recordatorio(socio.id)
      setToast(result.mensaje)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <button className="crm-scrim" type="button" aria-label="Cerrar ficha" onClick={onClose} />
      <aside className="crm-drawer" aria-label={`Ficha de ${nombreVisible(socio.nombre)}`}>
        <button className="crm-drawer-close" type="button" aria-label="Cerrar" onClick={onClose}><X size={20} /></button>
        <div className="crm-drawer-head">
          <span className="crm-avatar">{iniciales(socio.nombre)}</span>
          <div><h2>{nombreVisible(socio.nombre)}</h2><StatusTag estado={socio.estado_embudo} /></div>
        </div>

        <div className="crm-track" role="list" aria-label="Etapa del embudo">
          {ETAPAS.map((etapa) => (
            <button
              type="button"
              role="listitem"
              className={stage === etapa.id ? 'is-on' : ''}
              style={{ '--stage': `var(--st-${etapa.id})` } as CSSProperties}
              key={etapa.id}
              onClick={() => changeStage(etapa.id)}
            >
              <i className="sq" />
              <span>{etapa.label}</span>
            </button>
          ))}
        </div>

        <label>Matrícula por plan
          <select value={plan} onChange={(event) => setPlan(event.target.value)} onBlur={() => void update({ planInteres: plan || null })}>
            <option value="">Sin plan seleccionado</option>
            {data.planes.map((item) => <option key={item.id} value={`${item.categoria} · ${item.nombre}`}>{item.categoria} · {item.nombre}</option>)}
          </select>
        </label>
        <label>Próximo contacto
          <input type="datetime-local" value={contact} onChange={(event) => setContact(event.target.value)} onBlur={() => void update({ proximoContacto: contact ? new Date(contact).toISOString() : null })} />
        </label>
        <label>Notas del asesor
          <textarea value={notes} onChange={(event) => setNotes(event.target.value)} onBlur={() => void update({ notasAsesor: notes || null })} />
        </label>

        <div style={{ marginTop: 18 }}>
          <span style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>Conversación reciente con Sofía</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 210, overflowY: 'auto', padding: 10, borderRadius: 10, border: '1px solid var(--line)', background: 'var(--field)' }}>
            {cargandoChat ? (
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>Cargando conversación…</span>
            ) : mensajes.length ? mensajes.slice(-6).map((msg) => (
              <div
                key={msg.id}
                style={{
                  alignSelf: msg.rol === 'assistant' ? 'flex-end' : 'flex-start',
                  maxWidth: '88%',
                  padding: '8px 10px',
                  borderRadius: 10,
                  fontSize: 12.5,
                  lineHeight: 1.4,
                  background: msg.rol === 'assistant' ? 'var(--ink)' : 'var(--surface-2)',
                  color: msg.rol === 'assistant' ? 'var(--on-ink)' : 'var(--ink)',
                }}
              >
                <small style={{ display: 'block', opacity: 0.7, fontSize: 10, marginBottom: 2 }}>
                  {msg.rol === 'assistant' ? 'Sofía' : 'Socio'}{msg.fue_audio ? ' · audio' : ''}
                </small>
                {msg.contenido}
              </div>
            )) : (
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>Aún no hay mensajes registrados.</span>
            )}
          </div>
        </div>

        <dl className="crm-drawer-meta">
          <div><dt>Origen</dt><dd>{socio.origen}</dd></div>
          <div><dt>Última interacción</dt><dd>{fechaCorta(socio.ultima_interaccion)}</dd></div>
        </dl>

        <div className="crm-drawer-actions">
          <button type="button" onClick={() => void recordatorio()} disabled={saving}>Enviar recordatorio</button>
          {socio.telefono
            ? <a href={whatsappUrl(socio.telefono, `Hola ${nombreVisible(socio.nombre).split(' ')[0]}, te escribe WellFiT Huancayo.`)} target="_blank" rel="noreferrer">WhatsApp</a>
            : <span className="crm-no-phone">Sin teléfono asociado</span>}
        </div>
      </aside>
      <ToastBar message={toast} actionLabel={undo ? 'Deshacer' : undefined} onAction={undo || undefined} />
    </>
  )
}
