import type { CSSProperties } from 'react'
import { ETAPAS, type EstadoSocio, type OrigenSocio } from '../../types/wellfit'

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className={compact ? 'brand-mark brand-mark--compact' : 'brand-mark'} aria-label="WellFiT Huancayo">
      <img src="/wellfit-mark.webp" alt="" />
    </span>
  )
}

export function StatusTag({ estado }: { estado: EstadoSocio }) {
  const label = ETAPAS.find((item) => item.id === estado)?.label || estado
  return (
    <span className="status-tag">
      <i className="sq" style={{ '--c': `var(--st-${estado})` } as CSSProperties} />
      {label}
    </span>
  )
}

export function OriginTag({ origen }: { origen: OrigenSocio | string }) {
  return <span className="origin-tag">{origen}</span>
}

export function EmptyState({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="empty-state">
      <strong>{title}</strong>
      {detail && <span>{detail}</span>}
    </div>
  )
}

export function ToastBar({
  message,
  actionLabel,
  onAction,
}: {
  message: string
  actionLabel?: string
  onAction?: () => void
}) {
  if (!message) return null
  return (
    <div className="toast-bar" role="status">
      <span>{message}</span>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction}>{actionLabel}</button>
      )}
    </div>
  )
}
