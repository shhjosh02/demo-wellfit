import { useState } from 'react'
import type { DashboardData, EstadoVisita } from '../../types/wellfit'
import { crmApi } from '../../services/crmApi'
import { fechaCorta, nombreVisible } from '../../lib/format'
import { EmptyState, ToastBar } from '../ui/Primitives'

export default function VisitasView({
  data,
  refresh,
}: {
  data: DashboardData
  refresh: () => Promise<void>
}) {
  const [toast, setToast] = useState('')
  const visitas = [...data.visitas].sort((a, b) =>
    `${a.fecha_visita}`.localeCompare(`${b.fecha_visita}`),
  )

  const change = async (id: number, estado: EstadoVisita) => {
    await crmApi.actualizarVisita(id, estado)
    await refresh()
    setToast('Estado de visita actualizado.')
  }

  return (
    <div className="crm-view crm-visitas">
      {visitas.length ? (
        <div className="crm-visit-list">
          {visitas.map((visita) => (
            <article key={visita.id}>
              <div className="crm-visit-time">
                <b className="num">{visita.hora_texto}</b>
                <small>{fechaCorta(visita.fecha_visita)}</small>
              </div>
              <div className="crm-visit-person">
                <strong>{nombreVisible(visita.nombre)}</strong>
                <span>{visita.plan_interes || 'Plan pendiente'}</span>
                {visita.asesor_nombre && <small>Asesor: {visita.asesor_nombre}</small>}
              </div>
              <div className="crm-visit-actions">
                <button type="button" onClick={() => void change(visita.id, 'asistio')} disabled={visita.estado === 'asistio'}>Asistió</button>
                <button type="button" onClick={() => void change(visita.id, 'no_asistio')} disabled={visita.estado === 'no_asistio'}>No asistió</button>
                <button type="button" onClick={() => void change(visita.id, 'cancelada')} disabled={visita.estado === 'cancelada'}>Cancelar</button>
              </div>
            </article>
          ))}
        </div>
      ) : <EmptyState title="Sin visitas" detail="No hay visitas registradas." />}
      <ToastBar message={toast} />
    </div>
  )
}
