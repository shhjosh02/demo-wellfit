export type EstadoSocio =
  | 'registro'
  | 'atencion_ia'
  | 'visita_reservada'
  | 'asistio'
  | 'matriculado'
  | 'seguimiento'

export type OrigenSocio = 'Meta Ads' | 'Landing page' | 'WhatsApp directo'
export type EstadoVisita = 'agendada' | 'asistio' | 'no_asistio' | 'cancelada'

export interface Usuario {
  email: string
  role: 'admin'
}

export interface Plan {
  id: number
  categoria: string
  nombre: string
  inscripcion: number | string
  precio_regular: number | string
  precio_promo: number | string | null
  duracion: string | null
  beneficios: string | null
  activo: boolean
}

export interface Horario {
  id: number
  dias: string
  hora_apertura: string
  hora_cierre: string
  nota: string | null
}

export interface Negocio {
  nombre: string
  eslogan: string
  direccion: string
  whatsapp: string
}

export interface Catalogo {
  planes: Plan[]
  horarios: Horario[]
  negocio: Negocio
}

export interface MensajeSocio {
  id: number
  cliente_id: number
  rol: 'user' | 'assistant'
  contenido: string
  fue_audio: boolean
  creado_en: string
}

export interface Socio {
  id: number
  cliente_id: number
  nombre: string | null
  telefono: string | null
  origen: OrigenSocio
  plan_interes: string | null
  estado_embudo: EstadoSocio
  proximo_contacto: string | null
  notas_asesor: string | null
  ultima_interaccion: string | null
}

export interface Visita {
  id: number
  socio_id: number
  cliente_id: number
  nombre: string | null
  telefono: string | null
  estado_embudo: EstadoSocio
  plan_interes: string | null
  notas_asesor: string | null
  asesor_nombre: string | null
  fecha_visita: string
  hora_texto: string
  estado: EstadoVisita
  recordatorio_enviado: boolean
}

export interface TurnoDisponible {
  id: number
  asesor_id: number
  fecha_etiqueta: string
  hora: string
  disponible: boolean
  asesor_nombre: string
  rol: string
}

export interface DashboardData {
  conteos: Record<string, number>
  etapas: { etapa: EstadoSocio; cantidad: number }[]
  socios: Socio[]
  visitas: Visita[]
  planes: Plan[]
  horarios: Horario[]
  turnosDisponibles: TurnoDisponible[]
}

export const ETAPAS: { id: EstadoSocio; label: string }[] = [
  { id: 'registro', label: 'Registro' },
  { id: 'atencion_ia', label: 'Atención IA' },
  { id: 'visita_reservada', label: 'Visita reservada' },
  { id: 'asistio', label: 'Asistió' },
  { id: 'matriculado', label: 'Matriculado' },
  { id: 'seguimiento', label: 'Seguimiento' },
]

export const ORIGENES: OrigenSocio[] = [
  'Meta Ads',
  'Landing page',
  'WhatsApp directo',
]
