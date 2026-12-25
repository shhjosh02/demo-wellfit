import type {
  Catalogo,
  DashboardData,
  MensajeSocio,
  Plan,
  Socio,
  Usuario,
  Visita,
  EstadoSocio,
  EstadoVisita,
} from '../types/wellfit'

export interface ApiError extends Error {
  status?: number
}

async function api<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body && !headers.has('content-type')) {
    headers.set('content-type', 'application/json')
  }
  const response = await fetch(url, {
    ...init,
    headers,
    credentials: 'include',
  })
  const body = await response.json().catch(() => ({})) as Record<string, unknown>
  if (!response.ok) {
    const error = new Error(
      typeof body.error === 'string'
        ? body.error
        : 'No se pudo completar la solicitud.',
    ) as ApiError
    error.status = response.status
    throw error
  }
  return body as T
}

export const crmApi = {
  catalogo: () => api<Catalogo>('/api/public/catalogo'),
  login: (email: string, password: string) =>
    api<{ usuario: Usuario }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => api<{ usuario: Usuario }>('/api/auth/me'),
  logout: () =>
    api<{ ok: true }>('/api/auth/logout', { method: 'POST' }),
  dashboard: () => api<DashboardData>('/api/crm-data'),
  actualizarSocio: (id: number, cambios: {
    estadoEmbudo?: EstadoSocio
    planInteres?: string | null
    proximoContacto?: string | null
    notasAsesor?: string | null
  }) => api<{ socio: Socio }>(`/api/socios/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(cambios),
  }),
  mensajesSocio: (id: number) =>
    api<{ mensajes: MensajeSocio[] }>(`/api/socios/${id}/mensajes`),
  recordatorio: (id: number) =>
    api<{ enviado: boolean; simulado?: boolean; mensaje: string }>(
      `/api/socios/${id}/recordatorio-demo`,
      { method: 'POST', body: '{}' },
    ),
  actualizarVisita: (id: number, estado: EstadoVisita) =>
    api<{ visita: Visita }>(`/api/visitas/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    }),
  actualizarPlan: (id: number, cambios: {
    precioRegular?: number
    precioPromo?: number | null
    activo?: boolean
  }) => api<{ plan: Plan }>(`/api/planes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(cambios),
  }),
}
