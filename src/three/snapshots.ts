import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { buildCup, disposeCup, loadLogoTexture, type CupBase, type Vessel } from './cup'
import {
  type VisualKey,
  SCATTER,
  isCream,
  isScatter,
  isSyrup,
  makeAcaiBerry,
  makeBananaSlice,
  makeBis,
  makeDollop,
  makeGrape,
  makeMango,
  makeStrawberry,
  range,
  rng,
  scatterMesh,
  hashString,
} from './ingredients'
import { mat } from './materials'

/**
 * "Fotógrafo" 3D: renderiza combos e complementos uma vez, fora da tela,
 * e devolve imagens (object URLs) para os cards. Assim os cards não
 * precisam de um contexto WebGL cada um.
 */

export type SnapshotSpec =
  | { type: 'cup'; toppings: VisualKey[]; base: CupBase; vessel?: Vessel; size?: number }
  | { type: 'ingredient'; visual: VisualKey; size?: number }
  | { type: 'closeup'; toppings: VisualKey[]; base: CupBase; size?: number }

const cache = new Map<string, Promise<string>>()
let renderer: THREE.WebGLRenderer | null = null
let envTex: THREE.Texture | null = null
let queue: Promise<unknown> = Promise.resolve()
let pending = 0
let idleTimer = 0

function getRenderer() {
  if (renderer) return renderer
  const canvas = document.createElement('canvas')
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.9
  renderer.outputColorSpace = THREE.SRGBColorSpace
  const pmrem = new THREE.PMREMGenerator(renderer)
  envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  pmrem.dispose()
  return renderer
}

/** Libera o contexto quando a fila esvazia (sobra contexto para o 3D ao vivo). */
function scheduleRelease() {
  window.clearTimeout(idleTimer)
  idleTimer = window.setTimeout(() => {
    if (pending > 0 || !renderer) return
    renderer.dispose()
    renderer.forceContextLoss()
    renderer = null
    envTex?.dispose()
    envTex = null
  }, 1500)
}

function lights(scene: THREE.Scene) {
  scene.add(new THREE.AmbientLight('#ffffff', 0.35))
  const key = new THREE.DirectionalLight('#fff4ea', 2.4)
  key.position.set(-3, 6, 5)
  scene.add(key)
  const rim = new THREE.DirectionalLight('#d4b3ff', 2.6)
  rim.position.set(4, 3, -4)
  scene.add(rim)
  const fill = new THREE.DirectionalLight('#ffffff', 0.6)
  fill.position.set(3, 1, 4)
  scene.add(fill)
}

/** Monta um "punhado" do ingrediente para a foto do card. */
function ingredientGroup(key: VisualKey) {
  const r = rng(hashString(key))
  const g = new THREE.Group()
  if (isCream(key)) {
    // colherada de creme sobre uma base de açaí
    const base = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.38, 1),
      mat.acai(),
    )
    g.add(base)
    const d = makeDollop(key, 2.2)
    d.position.y = 0.1
    g.add(d)
    return g
  }
  if (isScatter(key)) {
    const def = SCATTER[key]!
    const n = key === 'granulado' ? 140 : key === 'amendoim' ? 70 : 26
    const ts: THREE.Matrix4[] = []
    for (let i = 0; i < n; i++) {
      // monte em forma de domo
      const a = r() * Math.PI * 2
      const rad = Math.sqrt(r()) * 0.42
      const y = Math.sqrt(Math.max(0, 1 - (rad / 0.46) ** 2)) * 0.26 + range(r, -0.02, 0.05)
      const s = range(r, def.scale[0], def.scale[1]) * 1.15
      ts.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)),
          new THREE.Vector3(s, s, s),
        ),
      )
    }
    g.add(scatterMesh(key, ts, r))
    return g
  }
  const place = (o: THREE.Object3D, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
    o.position.set(x, y, z)
    o.rotation.set(rx, ry, rz)
    g.add(o)
  }
  switch (key) {
    case 'morango': {
      const w = makeStrawberry(r)
      w.scale.setScalar(0.9)
      place(w, -0.18, 0.3, 0, 0.2, 0.4, 0.35)
      const h = makeStrawberry(r, true)
      h.scale.setScalar(0.85)
      place(h, 0.26, 0.15, 0.25, 0, -2.2, -1.2)
      break
    }
    case 'banana':
      place(makeBananaSlice(), -0.2, 0.05, 0.05, 0.25, 0, 0.1)
      place(makeBananaSlice(), 0.18, 0.12, -0.08, 0.5, 0.3, -0.25)
      place(makeBananaSlice(), 0.02, 0.32, 0.22, 1.0, 0, 0.15)
      break
    case 'uva':
      ;[
        [0, 0.1, 0],
        [0.24, 0.1, 0.06],
        [-0.22, 0.1, 0.1],
        [0.08, 0.1, 0.25],
        [-0.06, 0.1, -0.22],
        [0.02, 0.33, 0.04],
        [0.2, 0.3, -0.1],
      ].forEach(([x, y, z]) => place(makeGrape(), x, y, z, r(), r(), r() * 0.5))
      break
    case 'manga':
      ;[
        [0, 0.09, 0],
        [0.23, 0.09, 0.05],
        [-0.21, 0.09, 0.08],
        [0.05, 0.09, 0.24],
        [-0.03, 0.09, -0.22],
        [0.04, 0.28, 0.03],
        [-0.12, 0.27, 0.12],
      ].forEach(([x, y, z]) => place(makeMango(), x, y, z, r() * 0.4, r() * 2, r() * 0.4))
      break
    case 'bis':
      place(makeBis(), 0, 0.04, 0, 0, 0.3, 0)
      place(makeBis(), 0.06, 0.12, 0.08, 0.1, -0.5, 0.05)
      place(makeBis(), -0.05, 0.22, -0.02, -0.15, 1.2, -0.1)
      break
    default:
      place(makeAcaiBerry(), 0, 0.1, 0)
      place(makeAcaiBerry(), 0.2, 0.1, 0.08)
      place(makeAcaiBerry(), -0.18, 0.1, 0.1)
      place(makeAcaiBerry(), 0.03, 0.28, 0.05)
  }
  return g
}

function frame(camera: THREE.PerspectiveCamera, obj: THREE.Object3D, elevation: number, pad: number) {
  const box = new THREE.Box3().setFromObject(obj)
  const sphere = box.getBoundingSphere(new THREE.Sphere())
  const dist = (sphere.radius * pad) / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))
  const dir = new THREE.Vector3(0, Math.sin(elevation), Math.cos(elevation))
  camera.position.copy(sphere.center).addScaledVector(dir, dist)
  camera.lookAt(sphere.center)
  camera.near = dist / 20
  camera.far = dist * 4
  camera.updateProjectionMatrix()
}

async function render(spec: SnapshotSpec): Promise<string> {
  const size = spec.size ?? 640
  const r = getRenderer()
  r.setSize(size, size, false)
  const scene = new THREE.Scene()
  scene.environment = envTex
  scene.environmentIntensity = 0.55
  lights(scene)
  const camera = new THREE.PerspectiveCamera(spec.type === 'ingredient' ? 30 : 24, 1, 0.1, 100)

  let disposeAfter: THREE.Object3D | null = null
  if (spec.type === 'ingredient') {
    if (isSyrup(spec.visual) || spec.visual === 'leitePo') {
      const cup = buildCup({ toppings: [spec.visual], base: 'tradicional', frost: false, seed: hashString(spec.visual) })
      scene.add(cup)
      disposeAfter = cup
      camera.fov = 30
      camera.position.set(0, 4.9, 3.4)
      camera.lookAt(0, 2.6, 0)
      camera.updateProjectionMatrix()
    } else {
      const g = ingredientGroup(spec.visual)
      g.rotation.y = 0.5
      scene.add(g)
      frame(camera, g, 0.5, 0.8)
    }
  } else {
    const label = await loadLogoTexture().catch(() => null)
    const vessel = spec.type === 'cup' ? spec.vessel : undefined
    const cup = buildCup({ toppings: spec.toppings, base: spec.base, vessel, frost: true, label })
    cup.rotation.y = -0.25
    scene.add(cup)
    disposeAfter = cup
    if (spec.type === 'closeup') {
      camera.fov = 26
      camera.position.set(0.4, 4.6, 3.4)
      camera.lookAt(0, 2.5, 0)
      camera.updateProjectionMatrix()
    } else {
      cup.rotation.x = 0.05
      frame(camera, cup, 0.42, 0.86)
    }
  }

  r.render(scene, camera)
  const blob = await new Promise<Blob | null>((res) => r.domElement.toBlob(res, 'image/webp', 0.9))
  if (disposeAfter) disposeCup(disposeAfter)
  if (!blob) throw new Error('snapshot falhou')
  return URL.createObjectURL(blob)
}

export function snapshot(spec: SnapshotSpec): Promise<string> {
  const key = JSON.stringify(spec)
  let p = cache.get(key)
  if (p) return p
  pending++
  p = (queue = queue
    .catch(() => undefined)
    .then(() => new Promise((res) => requestAnimationFrame(() => res(null))))
    .then(() => render(spec))
    .finally(() => {
      pending--
      scheduleRelease()
    })) as Promise<string>
  cache.set(key, p)
  return p
}
