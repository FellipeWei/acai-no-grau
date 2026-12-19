import { useEffect, useRef, useState } from 'react'
import type { SnapshotSpec } from '../three/snapshots'

// Three.js só é baixado quando a primeira imagem é pedida
const loadSnapshot = () => import('../three/snapshots').then((m) => m.snapshot)

/**
 * Imagem gerada pelo "fotógrafo" 3D. Só renderiza quando chega perto da tela.
 * Para usar fotos reais da loja, troque por <img src="/fotos/...">.
 */
export function Render({ spec, alt, className }: { spec: SnapshotSpec; alt: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [src, setSrc] = useState<string | null>(null)
  const key = JSON.stringify(spec)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let alive = true
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        loadSnapshot()
          .then((snapshot) => snapshot(spec))
          .then((url) => alive && setSrc(url))
          .catch(() => undefined)
      },
      { rootMargin: '600px 0px' },
    )
    io.observe(el)
    return () => {
      alive = false
      io.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return (
    <div ref={ref} className={`render ${src ? 'is-ready' : ''} ${className ?? ''}`}>
      {src ? <img src={src} alt={alt} draggable={false} /> : <span className="render__ph" aria-hidden="true" />}
    </div>
  )
}
