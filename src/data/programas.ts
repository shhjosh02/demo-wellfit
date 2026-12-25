export interface Programa {
  slug: 'premium' | 'personal' | 'academy' | 'desafio27'
  categoria: 'Servicio Premium' | 'Personal Training' | 'Trainer Academy' | 'Desafío 27'
  nombre: string
  descripcion: string
  beneficios: string[]
  fotos: { src: string; alt: string }[]
  color: string
  on: string
}

export const PROGRAMAS: Programa[] = [
  {
    slug: 'premium',
    categoria: 'Servicio Premium',
    nombre: 'Servicio Premium',
    descripcion: 'Entrenamiento integral con evaluación física y un programa hecho para tus objetivos.',
    beneficios: ['Evaluación física', 'Programa de entrenamiento', 'Máquinas', 'Funcional', 'Bailes', 'Aeróbicos', 'Charlas'],
    fotos: [
      { src: '/media/sala-pesas.webp', alt: 'Zona de mancuernas y recepción' },
      { src: '/media/evaluacion-presion.webp', alt: 'Evaluación de presión' },
      { src: '/media/prensa-discos.webp', alt: 'Prensa inclinada y fuerza' },
      { src: '/media/entrenamiento-duo.webp', alt: 'Entrenamiento en pareja' },
      { src: '/media/sala-activa.webp', alt: 'Ambiente de sala' },
    ],
    color: '#ff5e00',
    on: '#ffffff',
  },
  {
    slug: 'personal',
    categoria: 'Personal Training',
    nombre: 'Personal Training',
    descripcion: 'Un entrenador enfocado en tu avance, con seguimiento constante y horarios a tu elección.',
    beneficios: ['Entrenador especializado', 'Evaluación constante', 'Dieta', 'Horario a tu elección'],
    fotos: [
      { src: '/media/personal-training.webp', alt: 'Coaching uno a uno' },
      { src: '/media/evaluacion-antropometria.webp', alt: 'Antropometría corporal' },
      { src: '/media/asistencia-press.webp', alt: 'Asistencia frente a ventanales' },
    ],
    color: '#c69c45',
    on: '#111113',
  },
  {
    slug: 'academy',
    categoria: 'Trainer Academy',
    nombre: 'Trainer Academy',
    descripcion: 'Formación aplicada con práctica intensiva en sala y fundamentos profesionales.',
    beneficios: ['Anatomía', 'Fisiología', 'Biomecánica', 'Nutrición deportiva', 'Sistemas de entrenamiento'],
    fotos: [
      { src: '/media/trainer-academy.webp', alt: 'Técnica en Bosu' },
      { src: '/media/planificacion-trainer.webp', alt: 'Planificación en pizarra' },
    ],
    color: '#c69c45',
    on: '#111113',
  },
  {
    slug: 'desafio27',
    categoria: 'Desafío 27',
    nombre: 'Desafío 27',
    descripcion: 'Entrena 27 de 30 días y recupera tu depósito con 15 % extra.',
    beneficios: ['27 de 30 días', 'Mínimo 60 minutos por día', 'Publicación en redes', 'Depósito + 15 %'],
    fotos: [
      { src: '/media/desafio27-polea.webp', alt: 'Polea funcional' },
      { src: '/media/comunidad-desafio27.webp', alt: 'Comunidad Desafío 27' },
    ],
    color: '#10b981',
    on: '#04130d',
  },
]
