import { useEffect, type DependencyList, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

type MotionScope = HTMLElement | Element | null

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function refreshScrollTriggers(): void {
  ScrollTrigger.refresh()
}

export function useGsapContext(
  scopeRef: RefObject<HTMLElement | null>,
  setup: (context: gsap.Context) => void,
  dependencies: DependencyList = [],
): void {
  useEffect(() => {
    const scope = scopeRef.current
    if (!scope) return

    const context = gsap.context((ctx) => setup(ctx), scope)
    return () => context.revert()
  }, dependencies)
}

export function revealImageCurtains(scope: MotionScope, selector = '[data-reveal]'): void {
  if (!scope || prefersReducedMotion()) return

  gsap.utils.toArray<HTMLElement>(selector, scope).forEach((container) => {
    const img = container.querySelector<HTMLElement>('img')

    gsap.fromTo(
      container,
      { clipPath: 'inset(12% 0% 0% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top 92%',
          end: 'top 52%',
          scrub: 0.5,
        },
      },
    )

    if (img) {
      gsap.fromTo(
        img,
        { scale: 1.08 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top 92%',
            end: 'top 45%',
            scrub: 0.5,
          },
        },
      )
    }
  })
}

export function revealMaskedHeadings(scope: MotionScope, selector = 'h2[data-mask]'): void {
  if (!scope || prefersReducedMotion()) return

  gsap.utils.toArray<HTMLElement>(selector, scope).forEach((heading) => {
    if (heading.parentElement) gsap.set(heading.parentElement, { overflow: 'hidden' })
    gsap.fromTo(
      heading,
      { yPercent: 100 },
      {
        yPercent: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: heading,
          start: 'top 92%',
          toggleActions: 'play none none reverse',
        },
      },
    )
  })
}

export function revealMountMask(scope: MotionScope, selector = '[data-mask-mount]'): void {
  if (!scope || prefersReducedMotion()) return

  const elements = gsap.utils.toArray<HTMLElement>(selector, scope)
  if (!elements.length) return

  gsap.fromTo(
    elements,
    { clipPath: 'inset(0 0 100% 0)', yPercent: 35, opacity: 0 },
    {
      clipPath: 'inset(0 0 0% 0%)',
      yPercent: 0,
      opacity: 1,
      duration: 0.65,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,clipPath,opacity',
    },
  )
}

export function createProgramNbaScroll(
  scope: MotionScope,
  cardSelector = '[data-nba-card]',
): void {
  if (!scope || prefersReducedMotion()) return

  gsap.utils.toArray<HTMLElement>(cardSelector, scope).forEach((card) => {
    const photo = card.querySelector<HTMLElement>('[data-nba-photo]')

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: card,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.45,
        invalidateOnRefresh: true,
      },
    })

    // Entrada inclinada (derecha abajo -> plano al centro -> salida inclinada al lado opuesto)
    tl.fromTo(
      card,
      { rotate: 3.5, scale: 0.88, y: 18, borderRadius: 22 },
      { rotate: 0, scale: 1, y: 0, borderRadius: 14, duration: 0.34, ease: 'power1.out' },
    )
      .to(card, { rotate: 0, scale: 1, y: 0, borderRadius: 14, duration: 0.34, ease: 'none' })
      .to(card, { rotate: -3.5, scale: 0.88, y: -18, borderRadius: 22, duration: 0.32, ease: 'power1.in' })

    if (photo) {
      gsap.fromTo(
        photo,
        { scale: 1.14, yPercent: -5 },
        {
          scale: 1.02,
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: card,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        },
      )
    }
  })
}

export function createHorizontalPhotoScrub(
  scope: MotionScope,
  stripSelector = '[data-photo-strip]',
): void {
  if (!scope || prefersReducedMotion()) return
  const strip = gsap.utils.toArray<HTMLElement>(stripSelector, scope)[0]
  if (!strip) return
}

export function createMethodologyRail(
  scope: MotionScope,
  selector = '[data-method-rail]',
): void {
  if (!scope) return

  const mm = gsap.matchMedia()
  mm.add('(max-width: 860px)', () => animateMethodRails(scope, selector, false))
  mm.add('(min-width: 861px)', () => animateMethodRails(scope, selector, true))
}

function animateMethodRails(scope: MotionScope, selector: string, horizontal: boolean): void {
  gsap.utils.toArray<HTMLElement>(selector, scope).forEach((rail) => {
    const progressBar = rail.querySelector<HTMLElement>('[data-method-progress]')
    const steps = gsap.utils.toArray<HTMLElement>('[data-method-step]', rail)
    if (!progressBar || !steps.length) return

    const axis = horizontal ? 'scaleX' : 'scaleY'
    gsap.set(progressBar, {
      [axis]: prefersReducedMotion() ? 1 : 0,
      transformOrigin: horizontal ? 'left center' : 'center top',
    })
    steps.forEach((step, index) => step.classList.toggle('is-active', prefersReducedMotion() || index === 0))
    if (prefersReducedMotion()) return

    const tween = gsap.to(progressBar, {
      [axis]: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: rail,
        start: 'top 78%',
        end: 'bottom 68%',
        scrub: 0.6,
      },
      onUpdate: () => {
        const progress = tween.progress()
        steps.forEach((step, index) => {
          step.classList.toggle('is-active', progress >= index / (steps.length - 1))
        })
      },
    })
  })
}

export interface CountUpOptions {
  to: number
  from?: number
  duration?: number
  decimals?: number
  prefix?: string
  suffix?: string
  trigger?: ScrollTrigger.Vars
}

export function animateCountUp(scope: MotionScope, selector: string, options: CountUpOptions): void {
  if (!scope) return
  gsap.utils.toArray<HTMLElement>(selector, scope).forEach((element) => {
    if (prefersReducedMotion()) {
      element.textContent = `${options.prefix ?? ''}${options.to.toFixed(options.decimals ?? 0)}${options.suffix ?? ''}`
      return
    }
    const counter = { value: options.from ?? 0 }
    gsap.to(counter, {
      value: options.to,
      duration: options.duration ?? 1.2,
      ease: 'power2.out',
      scrollTrigger: options.trigger,
      onUpdate: () => {
        element.textContent = `${options.prefix ?? ''}${counter.value.toFixed(options.decimals ?? 0)}${options.suffix ?? ''}`
      },
    })
  })
}

export function animateBars(scope: MotionScope, selector = '[data-bar]'): void {
  if (!scope) return
  gsap.utils.toArray<HTMLElement>(selector, scope).forEach((bar) => {
    const value = Number(bar.dataset.value ?? 100)
    gsap.set(bar, { scaleX: prefersReducedMotion() ? value / 100 : 0, transformOrigin: 'left center' })
    if (!prefersReducedMotion()) {
      gsap.to(bar, {
        scaleX: value / 100,
        duration: 1,
        ease: 'power2.out',
        scrollTrigger: { trigger: bar, start: 'top 88%', once: true },
      })
    }
  })
}

export function animateRing(scope: MotionScope, selector = '[data-ring]', circumference = 552): void {
  if (!scope) return
  gsap.utils.toArray<SVGCircleElement>(selector, scope).forEach((ring) => {
    const value = Math.max(0, Math.min(100, Number(ring.dataset.value ?? 0)))
    const offset = circumference * (1 - value / 100)
    gsap.set(ring, { strokeDasharray: circumference, strokeDashoffset: prefersReducedMotion() ? offset : circumference })
    if (!prefersReducedMotion()) {
      gsap.to(ring, {
        strokeDashoffset: offset,
        duration: 1.2,
        ease: 'power2.out',
        scrollTrigger: { trigger: ring, start: 'top 88%', once: true },
      })
    }
  })
}

export function createGaugeAnimation(scope: MotionScope, selector = '[data-gauge]'): void {
  if (!scope) return
  gsap.utils.toArray<HTMLElement>(selector, scope).forEach((gauge) => {
    gsap.set(gauge, { '--gauge-progress': 0 })
    if (prefersReducedMotion()) {
      gsap.set(gauge, { '--gauge-progress': gauge.dataset.value ?? 100 })
      return
    }
    gsap.to(gauge, {
      '--gauge-progress': gauge.dataset.value ?? 100,
      duration: 1.2,
      ease: 'power2.out',
      scrollTrigger: { trigger: gauge, start: 'top 88%', once: true },
    })
  })
}
