import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { PROGRAMAS } from '../../data/programas'
import type { Plan } from '../../types/wellfit'
import DesafioCalculator from './DesafioCalculator'
import { moneda, whatsappUrl } from '../../lib/format'
import { createProgramNbaScroll, useGsapContext } from '../../lib/motion'

type ProgramaItem = (typeof PROGRAMAS)[number]

function useIsMobile(query = '(max-width: 860px)'): boolean {
  const [matches, setMatches] = useState(() => (
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  ))

  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = () => setMatches(media.matches)
    onChange()
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [query])

  return matches
}

function fotosUnicas(programa: ProgramaItem) {
  const filtradas = programa.fotos.filter((foto) => !foto.src.includes('sala-activa'))
  return filtradas.length ? filtradas : programa.fotos
}

function ProgramGallery({ programa }: { programa: ProgramaItem }) {
  const fotos = fotosUnicas(programa)
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  const move = (direction: number) => {
    const track = trackRef.current
    if (!track) return
    const next = (active + direction + fotos.length) % fotos.length
    track.scrollTo({ left: track.clientWidth * next, behavior: 'smooth' })
    setActive(next)
  }

  const onScroll = () => {
    const track = trackRef.current
    if (track?.clientWidth) setActive(Math.round(track.scrollLeft / track.clientWidth))
  }

  return (
    <div className="program-gallery">
      <div className="program-gallery__track" ref={trackRef} onScroll={onScroll}>
        {fotos.map((foto, index) => (
          <figure key={foto.src}>
            <img src={foto.src} alt={foto.alt} loading="lazy" />
            <figcaption>{foto.alt}</figcaption>
            <span className="program-gallery__count mono">
              {String(index + 1).padStart(2, '0')} / {String(fotos.length).padStart(2, '0')}
            </span>
          </figure>
        ))}
      </div>
      <button className="program-gallery__arrow program-gallery__arrow--left" type="button" onClick={() => move(-1)} aria-label={`Foto anterior de ${programa.nombre}`}>
        <ChevronLeft size={20} />
      </button>
      <button className="program-gallery__arrow program-gallery__arrow--right" type="button" onClick={() => move(1)} aria-label={`Foto siguiente de ${programa.nombre}`}>
        <ChevronRight size={20} />
      </button>
    </div>
  )
}

function MobileProgramCard({
  programa,
  index,
  activos,
  allPlanes,
  whatsapp,
}: {
  programa: ProgramaItem
  index: number
  activos: Plan[]
  allPlanes: Plan[]
  whatsapp: string
}) {
  const fotos = fotosUnicas(programa)
  const [photoIdx, setPhotoIdx] = useState(0)
  const foto = fotos[photoIdx] ?? fotos[0]
  const firstPlan = activos[0]

  const cyclePhoto = (direction: number) => {
    setPhotoIdx((current) => (current + direction + fotos.length) % fotos.length)
  }

  return (
    <article
      className="program-nba-card"
      id={`programa-${programa.slug}`}
      data-nba-card
      style={{ '--program': programa.color, '--program-on': programa.on } as CSSProperties}
    >
      <div className="program-nba-card__bg" aria-hidden="true">
        <img src={foto.src} alt="" loading="lazy" data-nba-photo />
      </div>

      <div className="program-nba-card__top">
        <span className="program-nba-card__eyebrow mono">0{index + 1} · PROGRAMA</span>
        {fotos.length > 1 && (
          <div className="program-nba-card__switcher">
            <button type="button" onClick={() => cyclePhoto(-1)} aria-label={`Foto anterior de ${programa.nombre}`}>
              <ChevronLeft size={16} />
            </button>
            <span className="mono">{String(photoIdx + 1).padStart(2, '0')} / {String(fotos.length).padStart(2, '0')}</span>
            <button type="button" onClick={() => cyclePhoto(1)} aria-label={`Foto siguiente de ${programa.nombre}`}>
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      <div className="program-nba-card__body">
        <h3>{programa.nombre}</h3>
        <p>{programa.descripcion}</p>
        <span className="program-nba-card__enrollment">
          {firstPlan ? `Matrícula ${moneda(firstPlan.inscripcion)}` : 'Consulta matrícula con Sofía'}
        </span>
        <ul className="program-nba-card__benefits">
          {programa.beneficios.map((beneficio) => (
            <li key={beneficio}><span className="sq" />{beneficio}</li>
          ))}
        </ul>
        <div className="program-nba-card__plans">
          {activos.map((plan) => (
            <a
              key={plan.id}
              href={whatsappUrl(whatsapp, `Hola Sofía, vengo de la web y me interesa ${programa.nombre} · ${plan.nombre}.`)}
              target="_blank"
              rel="noreferrer"
            >
              <span>{plan.nombre}</span>
              <span className="program-nba-card__price mono">
                {plan.precio_promo != null && <s>{moneda(plan.precio_regular)}</s>}
                <strong>{moneda(plan.precio_promo ?? plan.precio_regular)}</strong>
                <b>Elegir</b>
              </span>
            </a>
          ))}
        </div>
        {programa.slug === 'desafio27' && <DesafioCalculator planes={allPlanes} />}
        <a
          className="wf-button wf-button--program"
          href={whatsappUrl(whatsapp, `Hola Sofía, vengo de la web y quiero información de ${programa.nombre}.`)}
          target="_blank"
          rel="noreferrer"
        >
          Consultar con Sofía <ChevronRight size={17} />
        </a>
      </div>
    </article>
  )
}

interface Props {
  planes: Plan[]
  whatsapp: string
}

export default function ProgramCarousel({ planes, whatsapp }: Props) {
  const isMobile = useIsMobile()
  const stackRef = useRef<HTMLDivElement>(null)

  useGsapContext(stackRef, () => {
    if (isMobile) createProgramNbaScroll(stackRef.current)
  }, [isMobile, planes.length])

  if (isMobile) {
    return (
      <div className="program-nba-stack" ref={stackRef}>
        {PROGRAMAS.map((programa, index) => (
          <MobileProgramCard
            key={programa.slug}
            programa={programa}
            index={index}
            activos={planes.filter((plan) => plan.categoria === programa.categoria && plan.activo)}
            allPlanes={planes}
            whatsapp={whatsapp}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="program-editorials">
      {PROGRAMAS.map((programa, index) => {
        const activos = planes.filter((plan: Plan) => plan.categoria === programa.categoria && plan.activo)
        const firstPlan = activos[0]
        return (
          <article
            className="program-editorial"
            id={`programa-${programa.slug}`}
            key={programa.slug}
            style={{ '--program': programa.color, '--program-on': programa.on } as CSSProperties}
          >
            <ProgramGallery programa={programa} />
            <div className="program-editorial__copy">
              <span className="wf-eyebrow mono">0{index + 1} · PROGRAMA</span>
              <h2 data-mask>{programa.nombre}</h2>
              <p>{programa.descripcion}</p>
              <span className="program-editorial__enrollment">
                {firstPlan ? `Matrícula ${moneda(firstPlan.inscripcion)}` : 'Consulta matrícula con Sofía'}
              </span>
              <ul className="program-editorial__benefits">
                {programa.beneficios.map((beneficio) => <li key={beneficio}><span className="sq" />{beneficio}</li>)}
              </ul>
              <div className="program-editorial__plans">
                {activos.map((plan) => (
                  <a key={plan.id} href={whatsappUrl(whatsapp, `Hola Sofía, vengo de la web y me interesa ${programa.nombre} · ${plan.nombre}.`)} target="_blank" rel="noreferrer">
                    <span>{plan.nombre}</span>
                    <i aria-hidden="true" />
                    <strong className="mono">{moneda(plan.precio_promo ?? plan.precio_regular)}</strong>
                    <b>Elegir</b>
                  </a>
                ))}
              </div>
              {programa.slug === 'desafio27' && <DesafioCalculator planes={planes} />}
              <a className="wf-button wf-button--program" href={whatsappUrl(whatsapp, `Hola Sofía, vengo de la web y quiero información de ${programa.nombre}.`)} target="_blank" rel="noreferrer">
                Consultar por WhatsApp <ChevronRight size={17} />
              </a>
            </div>
          </article>
        )
      })}
    </div>
  )
}
