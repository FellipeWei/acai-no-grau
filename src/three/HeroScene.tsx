import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, PerformanceMonitor } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { buildCup, disposeCup, loadLogoTexture, CUP } from './cup'
import { makeAcaiBerry, makeBananaSlice, makeStrawberry, rng, scatterMesh, range } from './ingredients'
import { Studio } from './Studio'
import { intro, pointer } from './intro'

const HERO_TOPPINGS = ['morango', 'banana', 'granola', 'leitePo', 'caldaChocolate'] as const

const easeOutBack = (t: number) => {
  const c1 = 1.5
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

type Floater = {
  obj: THREE.Object3D
  base: THREE.Vector3
  phase: number
  spin: THREE.Vector3
  delay: number
  scale: number
}

/** Ingredientes flutuando em volta do copo, em profundidades diferentes. */
function useFloaters(lite: boolean) {
  return useMemo(() => {
    const r = rng(42)
    const list: Floater[] = []
    const add = (obj: THREE.Object3D, base: [number, number, number], scale: number, delay: number) => {
      obj.scale.setScalar(0.0001)
      list.push({
        obj,
        base: new THREE.Vector3(...base),
        phase: r() * Math.PI * 2,
        spin: new THREE.Vector3(range(r, -0.4, 0.4), range(r, -0.5, 0.5), range(r, -0.3, 0.3)),
        delay,
        scale,
      })
    }
    add(makeStrawberry(r), [-2.05, 1.05, 0.6], 0.95, 0.0)
    add(makeStrawberry(r), [2.15, -0.55, 0.9], 0.8, 0.12)
    const b1 = makeBananaSlice()
    b1.rotation.set(1.15, 0, 0.3)
    const b2 = makeBananaSlice()
    b2.rotation.set(1.3, 0, -0.4)
    add(b1, [1.95, 1.45, -0.4], 1.0, 0.22)
    add(b2, [-1.85, -0.95, 1.0], 0.85, 0.3)
    add(makeAcaiBerry(), [-1.35, 2.0, -0.8], 1.1, 0.38)
    add(makeAcaiBerry(), [1.4, 0.35, 1.5], 0.9, 0.44)
    add(makeAcaiBerry(), [-2.35, -0.1, -0.6], 0.8, 0.5)
    if (!lite) {
      add(makeAcaiBerry(), [2.5, 0.95, -1.2], 0.7, 0.56)
      const b3 = makeBananaSlice()
      b3.rotation.set(0.9, 0, 0.6)
      add(b3, [-2.6, 1.75, -0.2], 0.6, 0.6)
      // pedaços de granola soltos
      const gr = rng(9)
      const ts = Array.from({ length: 7 }, () =>
        new THREE.Matrix4().compose(
          new THREE.Vector3(range(gr, -0.5, 0.5), range(gr, -0.35, 0.35), range(gr, -0.3, 0.3)),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(gr() * 6, gr() * 6, gr() * 6)),
          new THREE.Vector3().setScalar(range(gr, 1.1, 1.7)),
        ),
      )
      add(scatterMesh('granola', ts, gr), [2.35, -0.75, 0.3], 1, 0.66)
    }
    return list
  }, [lite])
}

function Cup({ lite, reduced }: { lite: boolean; reduced: boolean }) {
  const group = useRef<THREE.Group>(null!)
  const spinner = useRef<THREE.Group>(null!)
  const [label, setLabel] = useState<THREE.Texture | null>(null)
  const hovered = useRef(false)
  const drag = useRef({ active: false, lastX: 0, vel: 0 })
  const yaw = useRef(-0.35)
  const hoverAmt = useRef(0)
  const { gl, size } = useThree()

  useEffect(() => {
    loadLogoTexture().then(setLabel).catch(() => setLabel(null))
  }, [])

  const cup = useMemo(
    () => buildCup({ toppings: [...HERO_TOPPINGS], base: 'ninho', frost: true, label, lite, seed: 7 }),
    [label, lite],
  )
  useEffect(() => () => disposeCup(cup), [cup])

  const floaters = useFloaters(lite)

  // arrastar para girar (horizontal); o scroll vertical continua livre no celular
  useEffect(() => {
    const el = gl.domElement
    const down = (e: PointerEvent) => {
      drag.current.active = true
      drag.current.lastX = e.clientX
      el.style.cursor = 'grabbing'
    }
    const move = (e: PointerEvent) => {
      if (!drag.current.active) return
      const dx = e.clientX - drag.current.lastX
      drag.current.lastX = e.clientX
      drag.current.vel = dx * 0.006
      yaw.current += dx * 0.01
    }
    const up = () => {
      drag.current.active = false
      el.style.cursor = ''
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [gl])

  // enquadramento: o copo ocupa a altura no desktop e respeita a largura no celular
  const aspect = size.width / size.height
  const fit = Math.min(1, Math.max(0.62, aspect / 0.95))

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const d = Math.min(dt, 1 / 30)
    const rise = reduced ? 1 : intro.rise
    const scrollP = clamp01(window.scrollY / window.innerHeight)

    // flutuação + entrada de baixo
    const floatY = reduced ? 0 : Math.sin(t * 0.9) * 0.09
    group.current.position.y = -CUP.H * 0.8 * fit + floatY - (1 - rise) * 7 + scrollP * 1.2
    group.current.scale.setScalar(fit * (0.92 + 0.08 * rise) * (1 + hoverAmt.current * 0.035))

    // reação ao mouse
    hoverAmt.current = THREE.MathUtils.damp(hoverAmt.current, hovered.current ? 1 : 0, 5, d)
    const tx = reduced ? 0 : pointer.y * 0.12
    const tz = reduced ? 0 : -pointer.x * 0.07
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, 0.1 + tx, 3, d)
    group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, tz, 3, d)

    // giro lento + inércia do arraste
    if (!drag.current.active) {
      drag.current.vel = THREE.MathUtils.damp(drag.current.vel, 0, 2.5, d)
      yaw.current += drag.current.vel
      if (!reduced) yaw.current += d * (0.18 + hoverAmt.current * 0.25)
    }
    spinner.current.rotation.y = yaw.current + (1 - rise) * -1.2 + scrollP * 0.8

    // ingredientes flutuantes
    floaters.forEach((f, i) => {
      const p = clamp01((intro.items - f.delay) / 0.4)
      const s = reduced ? f.scale : f.scale * easeOutBack(p) * (p > 0 ? 1 : 0)
      f.obj.scale.setScalar(Math.max(0.0001, s * fit))
      const bob = reduced ? 0 : Math.sin(t * 0.8 + f.phase) * 0.12
      const px = reduced ? 0 : pointer.x * 0.12 * (1 + f.base.z * 0.3)
      const py = reduced ? 0 : pointer.y * 0.08 * (1 + f.base.z * 0.3)
      f.obj.position.set(
        (f.base.x + px) * fit * (aspect < 0.8 ? 0.82 : 1),
        (f.base.y + bob + py) * fit + scrollP * (0.6 + i * 0.12),
        f.base.z,
      )
      if (!reduced) {
        f.obj.rotation.x += f.spin.x * d
        f.obj.rotation.y += f.spin.y * d
        f.obj.rotation.z += f.spin.z * d
      }
    })
  })

  return (
    <>
      <group ref={group}>
        <group
          ref={spinner}
          onPointerOver={() => {
            hovered.current = true
            gl.domElement.style.cursor = 'grab'
          }}
          onPointerOut={() => {
            hovered.current = false
            if (!drag.current.active) gl.domElement.style.cursor = ''
          }}
        >
          <primitive object={cup} dispose={null} />
        </group>
        <ContactShadows
          position={[0, -0.01, 0]}
          opacity={0.45}
          scale={4.5}
          blur={2.6}
          far={2}
          resolution={256}
          color="#1d0638"
          frames={lite ? 1 : Infinity}
        />
      </group>
      {floaters.map((f, i) => (
        <primitive key={i} object={f.obj} dispose={null} />
      ))}
    </>
  )
}

export default function HeroScene({ active, lite, reduced }: { active: boolean; lite: boolean; reduced: boolean }) {
  const [dpr, setDpr] = useState<number>(Math.min(window.devicePixelRatio, lite ? 1.5 : 1.75))
  return (
    <Canvas
      className="hero-canvas"
      frameloop={active ? 'always' : 'never'}
      dpr={dpr}
      camera={{ position: [0, 0.3, 9.1], fov: 28, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 0.98
      }}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <Studio />
      <Cup lite={lite} reduced={reduced} />
    </Canvas>
  )
}
