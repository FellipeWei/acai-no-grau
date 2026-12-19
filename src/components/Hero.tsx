import { Component, Suspense, lazy, useLayoutEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { ArrowRight } from 'lucide-react'
import { useInView, useLite, useReducedMotion } from '../hooks/useMedia'
import { intro } from '../three/intro'
import { store } from '../data/store'
import './Hero.css'

const HeroScene = lazy(() => import('../three/HeroScene'))

/** Se o WebGL falhar, mostra o selo da marca no lugar do copo. */
class GLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed)
      return <img className="hero__fallback" src="/brand/logo.png" alt="" width={420} height={420} />
    return this.props.children
  }
}

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const lite = useLite()
  const visible = useInView(root, '0px')

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // header fica fora da seção: busca no documento inteiro
      const all = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel))
      const nav = all('[data-intro="nav"]')
      const logo = all('[data-intro="logo"]')
      const meta = all('[data-intro="meta"]')

      if (reduced) {
        intro.rise = 1
        intro.items = 1
        return
      }

      intro.rise = 0
      intro.items = 0
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.fromTo(root.current, { backgroundColor: '#35105f' }, { backgroundColor: '#6425a8', duration: 1.6, ease: 'power2.out' }, 0)
        .fromTo('.hero__glow', { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 2.2, ease: 'power3.out' }, 0.1)
        .fromTo('.hero__word--back', { xPercent: -38, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.6 }, 0.15)
        .fromTo('.hero__word--front', { xPercent: 38, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.6 }, 0.25)
        .to(intro, { rise: 1, duration: 2, ease: 'power4.out' }, 0.35)
        .to(intro, { items: 1, duration: 1.6, ease: 'power2.out' }, 1.0)
        .fromTo('.hero__badge', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.6 }, 1.4)
      if (logo.length) tl.fromTo(logo, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 1.1 }, 0.6)
      if (nav.length) tl.fromTo(nav, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.06 }, 0.75)
      if (meta.length) tl.fromTo(meta, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.09 }, 1.15)
    }, root)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section id="inicio" className="hero" ref={root} aria-labelledby="hero-title">
      <div className="hero__glow" aria-hidden="true" />

      <h1 id="hero-title" className="sr-only">
        Açaí no Grau: açaí cremoso em copos e combos, montado do seu jeito, em {store.city}
      </h1>

      <div className="hero__word hero__word--back" aria-hidden="true">
        Açaí
      </div>

      <div className="hero__stage">
        <GLBoundary>
          <Suspense fallback={null}>
            <HeroScene active={visible} lite={lite} reduced={reduced} />
          </Suspense>
        </GLBoundary>
      </div>

      <div className="hero__word hero__word--front" aria-hidden="true">
        No grau
      </div>

      <svg className="hero__badge" viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <path id="badge-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <circle cx="100" cy="100" r="99" fill="#b6e13b" />
        <text>
          <textPath href="#badge-circle" startOffset="0">
            O SABOR QUE IMPRESSIONA • FEITO NA HORA •
          </textPath>
        </text>
        <text x="100" y="96" textAnchor="middle" className="hero__badge-big">
          100%
        </text>
        <text x="100" y="122" textAnchor="middle" className="hero__badge-small">
          AÇAÍ DE VERDADE
        </text>
      </svg>

      <div className="hero__meta wrap">
        <div className="hero__copy">
          <p data-intro="meta" className="hero__lead">
            Açaí cremoso e gelado, montado do seu jeito, com mais de 20 complementos.
          </p>
          <p data-intro="meta" className="hero__hours">
            <span className="hero__dot" aria-hidden="true" />
            {store.city} · Seg. a sáb. 20h às 00h · Dom. 16h às 00h
          </p>
        </div>
        <div className="hero__actions">
          <a data-intro="meta" className="btn btn--light" href="#combos">
            Ver os combos <ArrowRight aria-hidden="true" />
          </a>
          <a data-intro="meta" className="btn btn--ghost hero__ghost" href="#monte">
            Montar meu açaí
          </a>
        </div>
      </div>
    </section>
  )
}
