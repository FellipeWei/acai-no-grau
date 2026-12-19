import { useEffect, useState } from 'react'

export function useMedia(query: string) {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

/** `?motion=full` na URL força as animações (útil para testar em máquinas com movimento reduzido). */
const forceMotion = typeof location !== 'undefined' && new URLSearchParams(location.search).get('motion') === 'full'
export const useReducedMotion = () => {
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  return forceMotion ? false : reduced
}
/** Celulares e tablets pequenos recebem a versão leve do 3D. */
export const useLite = () => useMedia('(max-width: 820px), (pointer: coarse)')

/** Verdadeiro enquanto o elemento estiver (perto de estar) na tela. */
export function useInView<T extends Element>(ref: React.RefObject<T | null>, margin = '200px') {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin])
  return inView
}

/** Revela [data-reveal] e .img-reveal uma única vez quando entram na tela. */
export function useRevealOnScroll(deps: unknown[] = []) {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in), .img-reveal:not(.is-in)')
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
