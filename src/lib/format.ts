import { ETAPAS } from '../types/wellfit'

const monedas = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
  maximumFractionDigits: 0,
})

export function moneda(valor: string | number | null | undefined): string {
  if (valor === null || valor === undefined || valor === '') return '—'
  const numero = Number(valor)
  return Number.isFinite(numero) ? monedas.format(numero) : '—'
}

export function fechaCorta(valor: string | null | undefined): string {
  if (!valor) return 'Sin fecha'
  const fecha = new Date(valor)
  if (Number.isNaN(fecha.getTime())) return valor
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(fecha)
}

export function horaLocalInput(valor: string | null | undefined): string {
  if (!valor) return ''
  const fecha = new Date(valor)
  if (Number.isNaN(fecha.getTime())) return ''
  const ajustada = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60_000)
  return ajustada.toISOString().slice(0, 16)
}

export function whatsappUrl(numero: string, mensaje: string): string {
  return `https://wa.me/${numero.replace(/\D/g, '')}?text=${encodeURIComponent(mensaje)}`
}

export function iniciales(nombre: string | null | undefined): string {
  const partes = (nombre || 'Socio pendiente').trim().split(/\s+/)
  return partes.slice(0, 2).map((parte) => parte[0]?.toUpperCase()).join('')
}

export function nombreVisible(nombre: string | null | undefined): string {
  return nombre?.trim() || 'Nombre pendiente'
}

export function etiquetaEstado(estado: string): string {
  return ETAPAS.find((etapa) => etapa.id === estado)?.label
    || estado.replaceAll('_', ' ')
}
