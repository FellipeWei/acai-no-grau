import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mat } from './materials'

export type VisualKey =
  | 'morango'
  | 'banana'
  | 'uva'
  | 'manga'
  | 'granola'
  | 'pacoca'
  | 'disquete'
  | 'amendoim'
  | 'chocobol'
  | 'sucrilhos'
  | 'cerealBall'
  | 'granulado'
  | 'jujuba'
  | 'leitePo'
  | 'bis'
  | 'mousseMorango'
  | 'mousseMaracuja'
  | 'cremePacoca'
  | 'cremeNinho'
  | 'cremeAvela'
  | 'caldaChocolate'
  | 'caldaMorango'
  | 'leiteCondensado'
  | 'caramelo'
  | 'acaiBerry'

/* ------------------------------------------------------------------ */
/* RNG determinístico: o mesmo pedido gera sempre o mesmo copo.         */
/* ------------------------------------------------------------------ */
export function rng(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return ((s >>> 0) % 100000) / 100000
  }
}
export type Rand = ReturnType<typeof rng>
export const range = (r: Rand, a: number, b: number) => a + (b - a) * r()
export function hashString(str: string) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Deforma os vértices com ruído para tirar a cara de "primitiva perfeita". */
function jitter(geo: THREE.BufferGeometry, amount: number, seed = 7) {
  const r = rng(seed)
  const pos = geo.getAttribute('position') as THREE.BufferAttribute
  // vértices coincidentes recebem o mesmo deslocamento (evita rachaduras)
  const moved = new Map<string, THREE.Vector3>()
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const key = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`
    let d = moved.get(key)
    if (!d) {
      d = new THREE.Vector3(range(r, -1, 1), range(r, -1, 1), range(r, -1, 1)).multiplyScalar(amount)
      moved.set(key, d)
    }
    pos.setXYZ(i, v.x + d.x, v.y + d.y, v.z + d.z)
  }
  geo.computeVertexNormals()
  return geo
}

/* ------------------------------------------------------------------ */
/* Geometrias compartilhadas (criadas uma vez)                          */
/* ------------------------------------------------------------------ */
const geoCache = new Map<string, THREE.BufferGeometry>()
function g(key: string, make: () => THREE.BufferGeometry) {
  let geo = geoCache.get(key)
  if (!geo) {
    geo = make()
    geo.userData.shared = true
    geoCache.set(key, geo)
  }
  return geo
}

const STRAWBERRY_PROFILE = [
  [0.0, -0.5],
  [0.1, -0.44],
  [0.22, -0.3],
  [0.33, -0.1],
  [0.39, 0.08],
  [0.38, 0.22],
  [0.3, 0.33],
  [0.16, 0.39],
  [0.0, 0.4],
].map(([x, y]) => new THREE.Vector2(x, y))

export const geos = {
  strawberry: () => g('strawberry', () => new THREE.LatheGeometry(STRAWBERRY_PROFILE, 28)),
  strawberryHalf: () => g('strawberryHalf', () => new THREE.LatheGeometry(STRAWBERRY_PROFILE, 16, 0, Math.PI)),
  strawberryCut: () =>
    g('strawberryCut', () => {
      const shape = new THREE.Shape()
      const pts = STRAWBERRY_PROFILE
      shape.moveTo(pts[0].x, pts[0].y)
      for (const p of pts) shape.lineTo(p.x, p.y)
      for (let i = pts.length - 1; i >= 0; i--) shape.lineTo(-pts[i].x, pts[i].y)
      const geo = new THREE.ShapeGeometry(shape, 12)
      // UV normalizada para a textura do corte
      const pos = geo.getAttribute('position')
      const uv = geo.getAttribute('uv')
      for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 0.8 + 0.5, (pos.getY(i) + 0.5) / 0.9)
      // o corte fica no plano x = 0 da meia-lathe (eixo Z na geometria)
      geo.rotateY(Math.PI / 2)
      return geo
    }),
  seed: () => g('seed', () => new THREE.SphereGeometry(0.018, 6, 4).scale(1, 1.6, 1)),
  leaf: () =>
    g('leaf', () => {
      const s = new THREE.Shape()
      s.moveTo(0, 0)
      s.quadraticCurveTo(0.07, 0.1, 0, 0.26)
      s.quadraticCurveTo(-0.07, 0.1, 0, 0)
      return new THREE.ShapeGeometry(s, 6)
    }),
  bananaSlice: () => g('bananaSlice', () => new THREE.CylinderGeometry(0.26, 0.25, 0.085, 32)),
  grape: () => g('grape', () => new THREE.SphereGeometry(0.13, 22, 16).scale(1, 1.15, 1)),
  mango: () => g('mango', () => new RoundedBoxGeometry(0.2, 0.18, 0.2, 3, 0.045)),
  granola: () => g('granola', () => jitter(new THREE.IcosahedronGeometry(0.085, 1), 0.022, 3)),
  pacoca: () => g('pacoca', () => jitter(new THREE.DodecahedronGeometry(0.065, 0), 0.016, 5)),
  amendoim: () => g('amendoim', () => jitter(new THREE.DodecahedronGeometry(0.034, 0), 0.01, 9)),
  chocobol: () => g('chocobol', () => new THREE.SphereGeometry(0.058, 14, 10)),
  disquete: () => g('disquete', () => new THREE.CylinderGeometry(0.075, 0.075, 0.032, 22)),
  sucrilhos: () =>
    g('sucrilhos', () => {
      const geo = new THREE.CircleGeometry(0.09, 10)
      const p = geo.getAttribute('position')
      const r = rng(21)
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i)
        const y = p.getY(i)
        const k = 1 + range(r, -0.18, 0.12)
        p.setXYZ(i, x * k, y * k, -(x * x + y * y) * 1.6)
      }
      geo.computeVertexNormals()
      return geo
    }),
  cerealBall: () => g('cerealBall', () => jitter(new THREE.IcosahedronGeometry(0.055, 1), 0.008, 13)),
  granulado: () => g('granulado', () => new THREE.CapsuleGeometry(0.012, 0.045, 2, 6)),
  jujuba: () => g('jujuba', () => new THREE.CapsuleGeometry(0.05, 0.05, 5, 12).scale(1, 0.8, 1)),
  bis: () => g('bis', () => new THREE.BoxGeometry(0.3, 0.075, 0.13)),
  acaiBerry: () => g('acaiBerry', () => new THREE.SphereGeometry(0.1, 20, 14)),
  powderGrain: () => g('powderGrain', () => new THREE.IcosahedronGeometry(0.013, 0)),
  dollop: () =>
    g('dollop', () => {
      const geo = new THREE.SphereGeometry(0.17, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.62)
      geo.scale(1, 0.62, 1)
      geo.translate(0, -0.02, 0)
      // ondulação suave de creme recém-colocado
      const p = geo.getAttribute('position')
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i)
        const z = p.getZ(i)
        const a = Math.atan2(z, x)
        const k = 1 + Math.sin(a * 3) * 0.05 + Math.sin(a * 5 + 1) * 0.03
        p.setXYZ(i, x * k, p.getY(i), z * k)
      }
      geo.computeVertexNormals()
      return geo
    }),
  powderMound: () =>
    g('powderMound', () => {
      const geo = new THREE.SphereGeometry(0.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)
      geo.scale(1, 0.45, 1)
      return jitter(geo, 0.012, 17)
    }),
}

/* ------------------------------------------------------------------ */
/* Peças individuais                                                   */
/* ------------------------------------------------------------------ */

function strawberrySeeds(half: boolean, rand: Rand) {
  const count = half ? 18 : 40
  const inst = new THREE.InstancedMesh(geos.seed(), mat.seed(), count)
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const up = new THREE.Vector3(0, 1, 0)
  const pts = STRAWBERRY_PROFILE
  for (let i = 0; i < count; i++) {
    const t = range(rand, 0.12, 0.8) * (pts.length - 1)
    const i0 = Math.floor(t)
    const f = t - i0
    const p = pts[i0].clone().lerp(pts[i0 + 1], f)
    const phi = half ? range(rand, 0.15, Math.PI - 0.15) : range(rand, 0, Math.PI * 2)
    const n = new THREE.Vector3(Math.sin(phi), 0.15, Math.cos(phi)).normalize()
    const pos = new THREE.Vector3(Math.sin(phi) * p.x * 1.01, p.y, Math.cos(phi) * p.x * 1.01)
    q.setFromUnitVectors(up, n)
    m.compose(pos, q, new THREE.Vector3(1, 1, 1))
    inst.setMatrixAt(i, m)
  }
  return inst
}

function strawberryLeaves(rand: Rand) {
  const grp = new THREE.Group()
  const n = 7
  for (let i = 0; i < n; i++) {
    const leaf = new THREE.Mesh(geos.leaf(), mat.leaf())
    const a = (i / n) * Math.PI * 2 + range(rand, -0.15, 0.15)
    leaf.position.set(0, 0.38, 0)
    leaf.rotation.set(0, a, 0)
    leaf.rotateX(-Math.PI / 2 + range(rand, 0.25, 0.6))
    grp.add(leaf)
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.025, 0.12, 6), mat.leaf())
  stem.position.y = 0.45
  grp.add(stem)
  return grp
}

export function makeStrawberry(rand: Rand, half = false) {
  const grp = new THREE.Group()
  if (half) {
    grp.add(new THREE.Mesh(geos.strawberryHalf(), mat.strawberrySkin()))
    grp.add(new THREE.Mesh(geos.strawberryCut(), mat.strawberryCut()))
    grp.add(strawberrySeeds(true, rand))
  } else {
    grp.add(new THREE.Mesh(geos.strawberry(), mat.strawberrySkin()))
    grp.add(strawberrySeeds(false, rand))
    grp.add(strawberryLeaves(rand))
  }
  return grp
}

export function makeBananaSlice() {
  return new THREE.Mesh(geos.bananaSlice(), [mat.bananaSide(), mat.bananaFace(), mat.bananaFace()])
}

export function makeBis() {
  const choc = mat.glossy('#3b1d10', 0.3)
  const wafer = mat.wafer()
  return new THREE.Mesh(geos.bis(), [wafer, wafer, choc, choc, choc, choc])
}

export function makeGrape() {
  return new THREE.Mesh(geos.grape(), mat.glossy('#a6cf5b', 0.22))
}

export function makeMango() {
  return new THREE.Mesh(geos.mango(), mat.glossy('#ffab1a', 0.3))
}

export function makeAcaiBerry() {
  return new THREE.Mesh(geos.acaiBerry(), mat.glossy('#22072a', 0.18))
}

/* ------------------------------------------------------------------ */
/* Cremes: um "doce" em espiral, como saído do bico de confeitar.       */
/* ------------------------------------------------------------------ */

export function swirlGeometry(opts: {
  r0: number
  r1: number
  rise: number
  turns: number
  tube0: number
  tube1: number
  segments?: number
}) {
  const { r0, r1, rise, turns, tube0, tube1, segments = 220 } = opts
  const pts: THREE.Vector3[] = []
  const N = 80
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const a = t * turns * Math.PI * 2
    const r = r0 + (r1 - r0) * Math.pow(t, 0.9)
    pts.push(new THREE.Vector3(Math.cos(a) * r, t * rise, Math.sin(a) * r))
  }
  const curve = new THREE.CatmullRomCurve3(pts)
  const geo = new THREE.TubeGeometry(curve, segments, 1, 20, false)
  // afunila o tubo ao longo do comprimento
  const pos = geo.getAttribute('position') as THREE.BufferAttribute
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute
  const c = new THREE.Vector3()
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i)
    curve.getPointAt(Math.min(u, 1), c)
    v.fromBufferAttribute(pos, i).sub(c)
    const k = tube0 + (tube1 - tube0) * Math.pow(u, 1.3)
    // achata levemente para parecer massa assentada
    v.multiplyScalar(k)
    v.y *= 0.86
    pos.setXYZ(i, c.x + v.x, c.y + v.y, c.z + v.z)
  }
  geo.computeVertexNormals()
  // ponta final
  const tip = new THREE.ConeGeometry(tube1 * 1.05, tube1 * 2.6, 16)
  const end = curve.getPointAt(1)
  tip.translate(end.x, end.y + tube1 * 0.9, end.z)
  return { geo, tip, curve }
}

const CREAM_COLORS: Partial<Record<VisualKey, string>> = {
  mousseMorango: '#f6a9bd',
  mousseMaracuja: '#f7d24f',
  cremePacoca: '#d6ab74',
  cremeNinho: '#fbf4e6',
  cremeAvela: '#5b321d',
}

export function makeDollop(key: VisualKey, scale = 1) {
  const color = CREAM_COLORS[key] ?? '#ffffff'
  const material = key === 'cremeAvela' ? mat.glossy(color, 0.32) : mat.cream(color)
  // colherada lisa e arredondada, levemente irregular (sem espiral)
  const grp = new THREE.Group()
  const blob = new THREE.Mesh(geos.dollop(), material)
  blob.userData.owned = false
  grp.add(blob)
  grp.scale.setScalar(scale)
  return grp
}

export const SYRUP_COLORS: Partial<Record<VisualKey, string>> = {
  caldaChocolate: '#3a170b',
  caldaMorango: '#b80f2a',
  leiteCondensado: '#f5ead0',
  caramelo: '#b86d14',
}

/* ------------------------------------------------------------------ */
/* Peças miúdas (instanciadas)                                          */
/* ------------------------------------------------------------------ */

type ScatterDef = {
  geo: () => THREE.BufferGeometry
  material: () => THREE.Material
  colors: string[]
  scale: [number, number]
  /** Quantas peças por radiano de setor no copo. */
  density: number
}

export const SCATTER: Partial<Record<VisualKey, ScatterDef>> = {
  granola: {
    geo: geos.granola,
    material: () => mat.crunchy('#ffffff'),
    colors: ['#c98a3e', '#b0712c', '#d9a55a', '#8f5a25'],
    scale: [0.8, 1.35],
    density: 12,
  },
  pacoca: {
    geo: geos.pacoca,
    material: () => mat.crunchy('#ffffff'),
    colors: ['#dcb57c', '#cfa268', '#e8c792'],
    scale: [0.7, 1.4],
    density: 12,
  },
  amendoim: {
    geo: geos.amendoim,
    material: () => mat.crunchy('#ffffff'),
    colors: ['#c9894a', '#d9a066', '#a86c34'],
    scale: [0.8, 1.5],
    density: 26,
  },
  chocobol: {
    geo: geos.chocobol,
    material: mat.instanceGlossy,
    colors: ['#3b1e12', '#4a2716', '#2f160c'],
    scale: [0.85, 1.15],
    density: 11,
  },
  disquete: {
    geo: geos.disquete,
    material: mat.instanceGlossy,
    colors: ['#e5322d', '#f4c430', '#2f7fe0', '#2fb35a', '#f47a20', '#8b3fd6'],
    scale: [0.9, 1.1],
    density: 10,
  },
  sucrilhos: {
    geo: geos.sucrilhos,
    material: () => mat.crunchy('#ffffff'),
    colors: ['#e9b24d', '#dc9a35', '#f1c46a'],
    scale: [0.85, 1.3],
    density: 9,
  },
  cerealBall: {
    geo: geos.cerealBall,
    material: () => mat.crunchy('#ffffff'),
    colors: ['#b98448', '#a87336', '#c9955a'],
    scale: [0.85, 1.2],
    density: 13,
  },
  granulado: {
    geo: geos.granulado,
    material: () => mat.matte('#ffffff', 0.6),
    colors: ['#3a1d10', '#4b2715', '#2a130a'],
    scale: [0.9, 1.1],
    density: 70,
  },
  jujuba: {
    geo: geos.jujuba,
    material: mat.gummy,
    colors: ['#ff3b4f', '#ffd23f', '#38d16a', '#ff8a2a', '#ff5fb0'],
    scale: [0.9, 1.15],
    density: 9,
  },
}

export function scatterMesh(key: VisualKey, transforms: THREE.Matrix4[], rand: Rand) {
  const def = SCATTER[key]!
  const mesh = new THREE.InstancedMesh(def.geo(), def.material(), transforms.length)
  const color = new THREE.Color()
  transforms.forEach((m, i) => {
    mesh.setMatrixAt(i, m)
    color.set(def.colors[Math.floor(rand() * def.colors.length)])
    mesh.setColorAt(i, color)
  })
  mesh.instanceMatrix.needsUpdate = true
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  return mesh
}

export function isCream(key: VisualKey) {
  return key in CREAM_COLORS
}
export function isSyrup(key: VisualKey) {
  return key in SYRUP_COLORS
}
export function isScatter(key: VisualKey) {
  return key in SCATTER
}
