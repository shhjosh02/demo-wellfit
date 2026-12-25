import { useState } from 'react'
import type { DashboardData, Plan } from '../../types/wellfit'
import { crmApi } from '../../services/crmApi'
import { moneda } from '../../lib/format'
import { EmptyState, ToastBar } from '../ui/Primitives'

export default function PlanesView({
  data,
  refresh,
}: {
  data: DashboardData
  refresh: () => Promise<void>
}) {
  const [toast, setToast] = useState('')
  const categorias = [...new Set(data.planes.map((plan) => plan.categoria))]

  const update = async (plan: Plan, payload: { precioRegular?: number; precioPromo?: number | null; activo?: boolean }) => {
    try {
      await crmApi.actualizarPlan(plan.id, payload)
      await refresh()
      setToast(`${plan.nombre} actualizado.`)
    } catch (caught) {
      setToast(caught instanceof Error ? caught.message : 'No se pudo actualizar el plan.')
    }
  }

  return (
    <div className="crm-view crm-planes">
      {categorias.map((categoria) => (
        <section key={categoria}>
          <h2>{categoria}</h2>
          <div className="crm-plan-list">
            {data.planes.filter((plan) => plan.categoria === categoria).map((plan) => (
              <article key={plan.id}>
                <div><strong>{plan.nombre}</strong><small>{plan.duracion || 'Duración no especificada'} · inscripción {moneda(plan.inscripcion)}</small></div>
                <label>Regular
                  <input type="number" min="0" step="0.01" defaultValue={Number(plan.precio_regular)} onBlur={(event) => {
                    const value = Number(event.target.value)
                    if (Number.isFinite(value) && value >= 0) void update(plan, { precioRegular: value })
                  }} />
                </label>
                <label>Promoción
                  <input type="number" min="0" step="0.01" defaultValue={plan.precio_promo === null ? '' : Number(plan.precio_promo)} onBlur={(event) => {
                    const value = event.target.value === '' ? null : Number(event.target.value)
                    if (value === null || (Number.isFinite(value) && value >= 0)) void update(plan, { precioPromo: value })
                  }} />
                </label>
                <label className="crm-plan-switch">
                  Activo
                  <button type="button" className={plan.activo ? 'is-on' : ''} aria-pressed={plan.activo} onClick={() => void update(plan, { activo: !plan.activo })}><span /></button>
                </label>
              </article>
            ))}
          </div>
        </section>
      ))}
      {!categorias.length && <EmptyState title="Sin planes" detail="No hay planes registrados." />}
      <ToastBar message={toast} />
    </div>
  )
}
