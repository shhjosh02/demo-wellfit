import { useMemo, useState, type CSSProperties } from 'react'
import type { DashboardData, EstadoSocio, OrigenSocio, Socio } from '../../types/wellfit'
import { ETAPAS, ORIGENES } from '../../types/wellfit'
import { EmptyState, StatusTag } from '../ui/Primitives'
import { fechaCorta, nombreVisible } from '../../lib/format'
import SocioDrawer from './SocioDrawer'

export default function SociosView({
  data,
  refresh,
  search,
}: {
  data: DashboardData
  refresh: () => Promise<void>
  search: string
}) {
  const [stage, setStage] = useState<EstadoSocio | ''>('')
  const [origin, setOrigin] = useState<OrigenSocio | ''>('')
  const [mode, setMode] = useState<'table' | 'board'>('table')
  const [selected, setSelected] = useState<Socio | null>(null)

  const socios = useMemo(() => data.socios.filter((socio) => {
    const matchesSearch = nombreVisible(socio.nombre).toLowerCase().includes(search.toLowerCase())
      || (socio.telefono || '').includes(search)
    return matchesSearch && (!stage || socio.estado_embudo === stage) && (!origin || socio.origen === origin)
  }), [data.socios, search, stage, origin])

  const chipCount = (etapa: EstadoSocio | '') => data.socios.filter((socio) =>
    (!etapa || socio.estado_embudo === etapa)
    && (!origin || socio.origen === origin)
  ).length

  return (
    <div className="crm-view crm-socios">
      <div className="crm-socios-toolbar">
        <div className="crm-chips">
          <button className={!stage ? 'is-on' : ''} type="button" onClick={() => setStage('')}>Todas <b className="num">{chipCount('')}</b></button>
          {ETAPAS.map((etapa) => (
            <button className={stage === etapa.id ? 'is-on' : ''} type="button" key={etapa.id} onClick={() => setStage(etapa.id)}>
              <i className="sq" style={{ '--c': `var(--st-${etapa.id})` } as CSSProperties} />{etapa.label} <b className="num">{chipCount(etapa.id)}</b>
            </button>
          ))}
        </div>
        <div className="crm-filter-row">
          <select value={origin} onChange={(event) => setOrigin(event.target.value as OrigenSocio | '')} aria-label="Filtrar origen">
            <option value="">Todos los orígenes</option>
            {ORIGENES.map((item) => <option key={item}>{item}</option>)}
          </select>
          <div className="crm-mode" aria-label="Modo de visualización">
            <button className={mode === 'table' ? 'is-on' : ''} type="button" onClick={() => setMode('table')}>Tabla</button>
            <button className={mode === 'board' ? 'is-on' : ''} type="button" onClick={() => setMode('board')}>Tablero</button>
          </div>
        </div>
      </div>

      {mode === 'table' ? (
        <div className="crm-table-wrap">
          {socios.length ? (
            <table className="crm-table">
              <thead><tr><th>Socio</th><th>Origen</th><th>Etapa</th><th>Plan</th><th>Última interacción</th></tr></thead>
              <tbody>
                {socios.map((socio) => (
                  <tr key={socio.id} onClick={() => setSelected(socio)}>
                    <td><strong>{nombreVisible(socio.nombre)}</strong><small>{socio.telefono || 'Sin teléfono'}</small></td>
                    <td>{socio.origen}</td><td><StatusTag estado={socio.estado_embudo} /></td><td>{socio.plan_interes || 'Sin plan'}</td><td>{fechaCorta(socio.ultima_interaccion)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <EmptyState title="Sin socios" detail="No hay resultados para los filtros actuales." />}
        </div>
      ) : (
        <div className="crm-board">
          {ETAPAS.map((etapa) => {
            const cards = socios.filter((socio) => socio.estado_embudo === etapa.id)
            return (
              <section key={etapa.id}>
                <h3><i className="sq" style={{ '--c': `var(--st-${etapa.id})` } as CSSProperties} />{etapa.label}<b className="num">{cards.length}</b></h3>
                {cards.map((socio) => (
                  <button className="crm-board-card" type="button" key={socio.id} onClick={() => setSelected(socio)}>
                    <strong>{nombreVisible(socio.nombre)}</strong><small>{socio.origen}</small><span>{socio.plan_interes || 'Sin plan'}</span>
                  </button>
                ))}
              </section>
            )
          })}
        </div>
      )}

      {selected && <SocioDrawer socio={selected} data={data} onClose={() => setSelected(null)} refresh={refresh} />}
    </div>
  )
}
