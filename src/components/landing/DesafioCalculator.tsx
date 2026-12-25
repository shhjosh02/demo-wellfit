import { useEffect, useRef, useState } from 'react'
import type { Plan } from '../../types/wellfit'
import { moneda } from '../../lib/format'
import gsap from 'gsap'
import { prefersReducedMotion } from '../../lib/motion'

export default function DesafioCalculator({ planes }: { planes: Plan[] }) {
  const [days, setDays] = useState(27)
  const [planId, setPlanId] = useState<number | ''>('')
  const ringRef = useRef<SVGCircleElement>(null)
  const opciones = planes.filter((plan) => plan.categoria === 'Desafío 27' && plan.activo)
  const plan = opciones.find((item) => item.id === planId) || opciones[0]

  useEffect(() => {
    if (plan && planId === '') setPlanId(plan.id)
  }, [plan, planId])

  useEffect(() => {
    const ring = ringRef.current
    if (!ring) return
    const circumference = 553
    const offset = circumference * (1 - days / 30)
    gsap.set(ring, { strokeDasharray: circumference })
    gsap.to(ring, {
      strokeDashoffset: offset,
      duration: prefersReducedMotion() ? 0 : 0.45,
      ease: 'power2.out',
      overwrite: true,
    })
  }, [days])

  const deposito = plan ? Number(plan.precio_promo ?? plan.precio_regular) : 0
  const cumple = days >= 27

  return (
    <div className="challenge-calculator">
      <div className="challenge-ring">
        <svg viewBox="0 0 200 200" aria-label={`${days} de 30 días`}>
          <circle className="challenge-ring__track" cx="100" cy="100" r="88" />
          <circle ref={ringRef} className="challenge-ring__fill" cx="100" cy="100" r="88" />
        </svg>
        <div><strong className="num">{days}</strong><small>/ 30 días</small></div>
      </div>
      <div className="challenge-controls">
        <label htmlFor="challenge-plan">Plan</label>
        <select id="challenge-plan" value={plan?.id ?? ''} onChange={(event) => setPlanId(Number(event.target.value))}>
          {opciones.map((item) => (
            <option key={item.id} value={item.id}>{item.nombre} — {moneda(item.precio_promo ?? item.precio_regular)}</option>
          ))}
        </select>
        <label htmlFor="challenge-days">Días entrenados: <strong className="num">{days}</strong></label>
        <input id="challenge-days" type="range" min="0" max="30" value={days} onChange={(event) => setDays(Number(event.target.value))} />
        <div className="challenge-result">
          <small>Recuperas</small>
          <strong className="num">{cumple && deposito ? moneda(deposito * 1.15) : (deposito ? 'Meta: 27 días' : '—')}</strong>
        </div>
      </div>
    </div>
  )
}
