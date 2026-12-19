import { useEffect } from 'react'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Road } from './components/Road'
import { Combos } from './components/Combos'
import { Builder } from './components/Builder'
import { Complements } from './components/Complements'
import { About } from './components/About'
import { Footer } from './components/Footer'
import { CartDrawer } from './components/CartDrawer'
import { Toast } from './components/Toast'
import { useReducedMotion, useRevealOnScroll } from './hooks/useMedia'
import './styles/app.css'

/** Parallax suave para elementos com data-parallax="velocidade". */
function useParallax(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'))
    let raf = 0
    const tick = () => {
      raf = 0
      const vh = window.innerHeight
      for (const el of els) {
        const r = el.getBoundingClientRect()
        if (r.bottom < -200 || r.top > vh + 200) continue
        const speed = parseFloat(el.dataset.parallax || '0')
        const offset = (r.top + r.height / 2 - vh / 2) * speed
        el.style.translate = `0 ${offset.toFixed(1)}px`
      }
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [enabled])
}

export default function App() {
  const reduced = useReducedMotion()
  useRevealOnScroll()
  useParallax(!reduced)

  return (
    <>
      <a className="skip-link" href="#combos">
        Pular para os combos
      </a>
      <Header />
      <main id="conteudo">
        <Hero />
        <Road />
        <Combos />
        <Builder />
        <Complements />
        <About />
      </main>
      <Footer />
      <CartDrawer />
      <Toast />
    </>
  )
}
