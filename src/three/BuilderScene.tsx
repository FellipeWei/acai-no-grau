import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { buildCup, disposeCup, loadLogoTexture, vesselHeight, type CupBase, type Vessel } from './cup'
import type { VisualKey } from './ingredients'
import { Studio } from './Studio'

type Props = {
  toppings: VisualKey[]
  base: CupBase
  vessel: Vessel
  scale: number
  active: boolean
  reduced: boolean
  lite: boolean
}

function LiveCup({ toppings, base, vessel, scale, reduced, lite }: Omit<Props, 'active'>) {
  const group = useRef<THREE.Group>(null!)
  const pop = useRef(0)
  const yaw = useRef(-0.4)
  const drag = useRef({ on: false, x: 0, v: 0 })
  const [label, setLabel] = useState<THREE.Texture | null>(null)
  const { gl } = useThree()

  useEffect(() => {
    loadLogoTexture().then(setLabel).catch(() => null)
  }, [])

  const key = toppings.join('|') + base + vessel
  const cup = useMemo(
    () => buildCup({ toppings, base, vessel, label, lite, frost: true }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, label, lite],
  )
  useEffect(() => {
    pop.current = 1
    return () => disposeCup(cup)
  }, [cup])

  useEffect(() => {
    const el = gl.domElement
    const down = (e: PointerEvent) => {
      drag.current.on = true
      drag.current.x = e.clientX
    }
    const move = (e: PointerEvent) => {
      if (!drag.current.on) return
      const dx = e.clientX - drag.current.x
      drag.current.x = e.clientX
      drag.current.v = dx * 0.006
      yaw.current += dx * 0.01
    }
    const up = () => (drag.current.on = false)
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [gl])

  const current = useRef(scale)
  const centerY = useRef(vesselHeight(vessel) * 0.5)
  useFrame((state, dt) => {
    const d = Math.min(dt, 1 / 30)
    current.current = THREE.MathUtils.damp(current.current, scale, 6, d)
    pop.current = THREE.MathUtils.damp(pop.current, 0, 7, d)
    const bounce = reduced ? 0 : Math.sin(pop.current * Math.PI) * 0.06
    group.current.scale.setScalar(current.current * (1 + bounce))
    if (!drag.current.on) {
      drag.current.v = THREE.MathUtils.damp(drag.current.v, 0, 2.5, d)
      yaw.current += drag.current.v + (reduced ? 0 : d * 0.25)
    }
    group.current.rotation.y = yaw.current
    centerY.current = THREE.MathUtils.damp(centerY.current, vesselHeight(vessel) * 0.5, 6, d)
    group.current.position.y = -centerY.current * current.current + (reduced ? 0 : Math.sin(state.clock.elapsedTime) * 0.05)
  })

  return (
    <group ref={group}>
      <primitive object={cup} dispose={null} />
      <ContactShadows position={[0, -0.01, 0]} opacity={0.35} scale={4} blur={2.4} far={2} resolution={256} color="#35105f" />
    </group>
  )
}

export default function BuilderScene(props: Props) {
  const { active, ...rest } = props
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={Math.min(window.devicePixelRatio, rest.lite ? 1.5 : 1.75)}
      camera={{ position: [0, 0.8, 8.6], fov: 26 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        camera.lookAt(0, 0.1, 0)
      }}
      style={{ touchAction: 'pan-y', cursor: 'grab' }}
      aria-hidden="true"
    >
      <Studio intensity={1.05} />
      <LiveCup {...rest} />
    </Canvas>
  )
}
