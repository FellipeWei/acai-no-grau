import * as THREE from 'three'
import { mat } from './materials'
import {
  type Rand,
  type VisualKey,
  SCATTER,
  SYRUP_COLORS,
  geos,
  hashString,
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
  swirlGeometry,
} from './ingredients'

/* Medidas do copo (unidades da cena). */
export const CUP = {
  H: 2.4,
  R0: 0.74,
  R1: 1.0,
  FILL: 2.28,
  DOME: 0.46,
}
export const cupR = (y: number) => CUP.R0 + ((CUP.R1 - CUP.R0) * y) / CUP.H
const DOME_R = cupR(CUP.FILL) - 0.025
const domeY = (r: number) => CUP.FILL + CUP.DOME * Math.pow(Math.max(0, 1 - (r / DOME_R) ** 2), 0.7)
const domeSlope = (r: number) => (domeY(r + 0.01) - domeY(r - 0.01)) / 0.02

export type CupBase = 'tradicional' | 'ninho' | 'morango'

export type CupOptions = {
  toppings: VisualKey[]
  base?: CupBase
  /** Gotas de condensação no copo. */
  frost?: boolean
  /** Textura do selo (logo) aplicada no copo. */
  label?: THREE.Texture | null
  seed?: number
  /** Menos detalhes (celular, miniaturas). */
  lite?: boolean
}

const up = new THREE.Vector3(0, 1, 0)

/** Posição e orientação sobre o domo de açaí. */
function onDome(r: number, a: number, lift: number, rand: Rand, tilt = 1) {
  const y = domeY(r)
  const s = domeSlope(r)
  const radial = new THREE.Vector3(Math.cos(a), 0, Math.sin(a))
  const normal = radial.clone().multiplyScalar(-s).add(up).normalize()
  const pos = radial.clone().multiplyScalar(r).add(new THREE.Vector3(0, y, 0)).addScaledVector(normal, lift)
  const q = new THREE.Quaternion().setFromUnitVectors(up, normal)
  const spin = new THREE.Quaternion().setFromAxisAngle(normal, rand() * Math.PI * 2)
  const wobble = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(range(rand, -0.3, 0.3) * tilt, 0, range(rand, -0.3, 0.3) * tilt),
  )
  q.premultiply(spin).multiply(wobble)
  return { pos, q, normal, radial }
}

/* ------------------------------------------------------------------ */
/* Copo                                                                */
/* ------------------------------------------------------------------ */

function cupShell() {
  const grp = new THREE.Group()
  const outer: THREE.Vector2[] = []
  const wall = 0.022
  outer.push(new THREE.Vector2(0, 0))
  outer.push(new THREE.Vector2(CUP.R0 - 0.04, 0))
  outer.push(new THREE.Vector2(CUP.R0, 0.03))
  for (let i = 1; i <= 12; i++) {
    const y = (i / 12) * CUP.H
    outer.push(new THREE.Vector2(cupR(y), y))
  }
  // borda enrolada
  outer.push(new THREE.Vector2(CUP.R1 + 0.03, CUP.H + 0.01))
  outer.push(new THREE.Vector2(CUP.R1 + 0.035, CUP.H + 0.04))
  outer.push(new THREE.Vector2(CUP.R1 + 0.01, CUP.H + 0.055))
  outer.push(new THREE.Vector2(CUP.R1 - wall, CUP.H + 0.03))
  for (let i = 12; i >= 1; i--) {
    const y = (i / 12) * CUP.H
    outer.push(new THREE.Vector2(cupR(y) - wall, y))
  }
  outer.push(new THREE.Vector2(0, wall))
  const shell = new THREE.Mesh(new THREE.LatheGeometry(outer, 72), mat.cup())
  shell.renderOrder = 10
  shell.userData.owned = true
  grp.add(shell)

  const rim = new THREE.Mesh(new THREE.TorusGeometry(CUP.R1 + 0.012, 0.024, 10, 72), mat.cupRim())
  rim.rotation.x = Math.PI / 2
  rim.position.y = CUP.H + 0.03
  rim.renderOrder = 11
  rim.userData.owned = true
  grp.add(rim)
  return grp
}

/** Gotículas de condensação: é o que faz o copo parecer gelado. */
function frostDrops(rand: Rand, count: number) {
  const geo = new THREE.SphereGeometry(1, 10, 6)
  const mesh = new THREE.InstancedMesh(geo, mat.drop(), count)
  mesh.userData.owned = true
  const m = new THREE.Matrix4()
  for (let i = 0; i < count; i++) {
    const y = range(rand, 0.15, CUP.H - 0.12)
    const a = rand() * Math.PI * 2
    const r = cupR(y) + 0.008
    const pos = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)
    const n = new THREE.Vector3(Math.cos(a), -0.1, Math.sin(a)).normalize()
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n)
    const big = rand() > 0.88
    const s = big ? range(rand, 0.02, 0.034) : range(rand, 0.005, 0.014)
    m.compose(pos, q, new THREE.Vector3(s, s * (big ? 1.35 : 1), s * 0.45))
    mesh.setMatrixAt(i, m)
  }
  mesh.renderOrder = 12
  return mesh
}

/** Selo com o logo, curvado acompanhando o copo. */
function cupLabel(tex: THREE.Texture) {
  const y0 = 1.5
  const y1 = 2.22
  const w = 0.8
  const geo = new THREE.CylinderGeometry(cupR(y1) + 0.006, cupR(y0) + 0.006, y1 - y0, 48, 1, true, -w / 2, w)
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshPhysicalMaterial({
      map: tex,
      transparent: true,
      roughness: 0.3,
      clearcoat: 0.8,
      alphaTest: 0.02,
      depthWrite: false,
    }),
  )
  m.position.y = (y0 + y1) / 2
  m.renderOrder = 13
  m.userData.owned = true
  m.userData.ownedMaterial = true
  return m
}

/* ------------------------------------------------------------------ */
/* Conteúdo: camadas visíveis pelo copo transparente                    */
/* ------------------------------------------------------------------ */

function band(y0: number, y1: number, material: THREE.Material, inset = 0.03) {
  const geo = new THREE.CylinderGeometry(cupR(y1) - inset, cupR(y0) - inset, y1 - y0, 64, 1, true)
  const m = new THREE.Mesh(geo, material)
  m.position.y = (y0 + y1) / 2
  m.userData.owned = true
  return m
}

const BASE_BAND: Record<CupBase, string> = {
  tradicional: '#f3e6c6',
  ninho: '#fbf5e8',
  morango: '#f39bb2',
}

function layers(base: CupBase, rand: Rand, lite: boolean) {
  const grp = new THREE.Group()
  const acai = mat.acaiInner()
  // fundo
  const floor = new THREE.Mesh(new THREE.CircleGeometry(CUP.R0 - 0.03, 48), acai)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0.035
  floor.userData.owned = true
  grp.add(floor)

  const cream = mat.cream(BASE_BAND[base])
  const creamTop = base === 'tradicional' ? 1.16 : 1.26
  grp.add(band(0.03, 1.02, acai))
  // borda ondulada entre camadas: um anel de creme levemente deformado
  grp.add(band(1.02, creamTop, cream))
  grp.add(band(creamTop, creamTop + 0.16, mat.crunchy('#b77a37')))
  grp.add(band(creamTop + 0.16, CUP.FILL, acai))

  // grânulos de granola encostados na parede, dando a camada crocante
  if (!lite) {
    const n = 90
    const ts: THREE.Matrix4[] = []
    const m = new THREE.Matrix4()
    for (let i = 0; i < n; i++) {
      const y = range(rand, creamTop + 0.01, creamTop + 0.15)
      const a = rand() * Math.PI * 2
      const r = cupR(y) - 0.1
      m.compose(
        new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6)),
        new THREE.Vector3().setScalar(range(rand, 0.5, 0.75)),
      )
      ts.push(m.clone())
    }
    const gr = scatterMesh('granola', ts, rand)
    gr.userData.owned = false
    grp.add(gr)
  }
  return grp
}

/** Domo de açaí com o redemoinho cremoso por cima. */
function acaiTop() {
  const grp = new THREE.Group()
  const prof: THREE.Vector2[] = []
  const N = 26
  for (let i = 0; i <= N; i++) {
    const r = DOME_R * (1 - i / N)
    prof.push(new THREE.Vector2(r, domeY(r)))
  }
  prof.unshift(new THREE.Vector2(DOME_R, CUP.FILL - 0.04))
  const dome = new THREE.Mesh(new THREE.LatheGeometry(prof, 72), mat.acai())
  dome.userData.owned = true
  grp.add(dome)

  const r0 = 0.6
  const { geo, tip } = swirlGeometry({ r0, r1: 0.05, rise: 0.62, turns: 2.35, tube0: 0.21, tube1: 0.07 })
  const swirl = new THREE.Mesh(geo, mat.acai())
  const tipM = new THREE.Mesh(tip, mat.acai())
  swirl.position.y = tipM.position.y = domeY(r0) + 0.06
  swirl.userData.owned = tipM.userData.owned = true
  grp.add(swirl, tipM)
  return { grp, swirlBase: domeY(r0) + 0.06 }
}

/* ------------------------------------------------------------------ */
/* Caldas: fio em zigue-zague sobre o topo e escorrendo pelo copo        */
/* ------------------------------------------------------------------ */

function syrupMesh(key: VisualKey, rand: Rand, offset: number, swirlBase: number) {
  const color = SYRUP_COLORS[key]!
  const material = key === 'leiteCondensado' ? mat.glossy(color, 0.22) : mat.glossy(color, 0.1)
  const grp = new THREE.Group()
  const pts: THREE.Vector3[] = []
  // espiral sobre o redemoinho + laços sobre o domo
  const turns = 2.2
  const N = 90
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const a = offset + t * turns * Math.PI * 2
    const r = 0.92 - t * 0.78 + Math.sin(t * 40 + offset) * 0.05
    const onSwirl = r < 0.62
    let y = domeY(r) + 0.035
    if (onSwirl) {
      const k = 1 - (r - 0.05) / 0.57
      y = Math.max(y, swirlBase + k * 0.62 + 0.22 * (1 - k * 0.6))
    }
    pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r))
  }
  const curve = new THREE.CatmullRomCurve3(pts)
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 260, 0.032, 8, false), material)
  tube.userData.owned = true
  grp.add(tube)

  // escorridos pela lateral externa
  const drips = 4
  for (let i = 0; i < drips; i++) {
    const a = offset + (i / drips) * Math.PI * 2 + range(rand, -0.3, 0.3)
    const len = range(rand, 0.25, 0.75)
    const dPts: THREE.Vector3[] = []
    for (let j = 0; j <= 8; j++) {
      const t = j / 8
      const y = CUP.H + 0.05 - t * len
      const r = (y > CUP.H ? CUP.R1 + 0.03 : cupR(y) + 0.03) + Math.sin(t * 3) * 0.004
      dPts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r))
    }
    dPts.unshift(new THREE.Vector3(Math.cos(a) * (CUP.R1 - 0.1), CUP.FILL + 0.04, Math.sin(a) * (CUP.R1 - 0.1)))
    const dc = new THREE.CatmullRomCurve3(dPts)
    const dt = new THREE.Mesh(new THREE.TubeGeometry(dc, 40, 0.028, 8, false), material)
    const end = dPts[dPts.length - 1]
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), material)
    drop.scale.set(1, 1.3, 1)
    drop.position.copy(end).add(new THREE.Vector3(0, -0.02, 0))
    dt.userData.owned = drop.userData.owned = true
    grp.add(dt, drop)
  }
  return grp
}

/* ------------------------------------------------------------------ */
/* Montagem final                                                       */
/* ------------------------------------------------------------------ */

const PIECE_COUNT: Partial<Record<VisualKey, number>> = {
  morango: 3,
  banana: 4,
  uva: 4,
  manga: 5,
  bis: 3,
  acaiBerry: 4,
}

function makePiece(key: VisualKey, rand: Rand): { obj: THREE.Object3D; lift: number; flat?: boolean } {
  switch (key) {
    case 'morango': {
      const s = makeStrawberry(rand, true)
      s.scale.setScalar(0.62)
      // meia fruta deitada com o corte para cima e levemente para fora
      s.rotation.set(0, 0, -Math.PI / 2)
      const mid = new THREE.Group()
      mid.rotation.y = Math.PI / 2
      mid.add(s)
      const w = new THREE.Group()
      w.add(mid)
      return { obj: w, lift: 0.11 }
    }
    case 'banana': {
      const b = makeBananaSlice()
      b.rotation.x = range(rand, -0.5, 0.5)
      const w = new THREE.Group()
      w.add(b)
      return { obj: w, lift: 0.05 }
    }
    case 'uva':
      return { obj: makeGrape(), lift: 0.1 }
    case 'manga':
      return { obj: makeMango(), lift: 0.08 }
    case 'bis': {
      const b = makeBis()
      b.rotation.z = range(rand, -0.6, 0.6)
      const w = new THREE.Group()
      w.add(b)
      return { obj: w, lift: 0.06 }
    }
    default:
      return { obj: makeAcaiBerry(), lift: 0.08 }
  }
}

export function buildCup(opts: CupOptions) {
  const { toppings, base = 'tradicional', frost = true, label = null, lite = false } = opts
  const seed = opts.seed ?? hashString(toppings.join('|') + base)
  const rand = rng(seed)

  const root = new THREE.Group()
  root.name = 'acai-cup'
  root.add(layers(base, rand, lite))
  const { grp: top, swirlBase } = acaiTop()
  root.add(top)

  const decor = toppings.filter((k) => !isSyrup(k) && k !== 'leitePo')
  const syrups = toppings.filter(isSyrup)
  const hasPowder = toppings.includes('leitePo')

  // setores ao redor do redemoinho
  const n = Math.max(decor.length, 1)
  const startA = rand() * Math.PI * 2
  decor.forEach((key, i) => {
    const a0 = startA + (i / n) * Math.PI * 2
    const span = (Math.PI * 2) / n
    if (isCream(key)) {
      const d = makeDollop(key, n > 4 ? 0.95 : 1.15)
      const { pos, q } = onDome(0.74, a0 + span / 2, 0.0, rand, 0.3)
      d.position.copy(pos)
      d.quaternion.copy(q)
      root.add(d)
      return
    }
    if (isScatter(key)) {
      const def = SCATTER[key]!
      const count = Math.round(def.density * span * (lite ? 0.6 : 1))
      const ts: THREE.Matrix4[] = []
      for (let j = 0; j < count; j++) {
        const r = range(rand, 0.6, 0.95)
        const a = a0 + range(rand, 0.05, 0.95) * span
        const s = range(rand, def.scale[0], def.scale[1])
        const { pos, q } = onDome(r, a, 0.03 * s, rand, 2)
        ts.push(new THREE.Matrix4().compose(pos, q, new THREE.Vector3(s, s, s)))
      }
      root.add(scatterMesh(key, ts, rand))
      return
    }
    const count = Math.max(2, Math.round((PIECE_COUNT[key] ?? 3) * Math.min(1.4, span / (Math.PI / 2))))
    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) / count
      const r = range(rand, 0.68, 0.86)
      const a = a0 + (0.1 + t * 0.8) * span
      const { obj, lift } = makePiece(key, rand)
      const { pos, q, radial } = onDome(r, a, lift, rand, 0.6)
      obj.position.copy(pos)
      obj.quaternion.copy(q)
      if (key === 'morango') {
        // aponta a fruta para fora do copo
        obj.lookAt(pos.clone().add(radial).add(new THREE.Vector3(0, -0.35, 0)))
      }
      if (key === 'banana') {
        obj.lookAt(pos.clone().add(radial.clone().multiplyScalar(0.6)).add(new THREE.Vector3(0, 1, 0)))
        obj.rotateX(Math.PI / 2)
      }
      root.add(obj)
    }
  })

  syrups.forEach((key, i) => root.add(syrupMesh(key, rand, i * 1.7 + startA, swirlBase)))

  if (hasPowder) {
    const count = lite ? 160 : 420
    const ts: THREE.Matrix4[] = []
    for (let j = 0; j < count; j++) {
      const onTopSwirl = rand() < 0.45
      let pos: THREE.Vector3
      if (onTopSwirl) {
        const t = rand()
        const a = t * 2.35 * Math.PI * 2
        const r = 0.6 + (0.05 - 0.6) * Math.pow(t, 0.9)
        const k = 0.21 + (0.07 - 0.21) * Math.pow(t, 1.3)
        pos = new THREE.Vector3(Math.cos(a) * r, swirlBase + t * 0.62 + k * 0.82, Math.sin(a) * r)
        pos.x += range(rand, -k, k) * 0.5
        pos.z += range(rand, -k, k) * 0.5
      } else {
        const r = range(rand, 0.55, 0.95)
        const a = rand() * Math.PI * 2
        pos = onDome(r, a, 0.012, rand).pos
      }
      const s = range(rand, 0.6, 1.5)
      ts.push(new THREE.Matrix4().compose(pos, new THREE.Quaternion(), new THREE.Vector3(s, s, s)))
    }
    const powder = new THREE.InstancedMesh(geos.powderGrain(), mat.powder(), count)
    ts.forEach((m, i) => powder.setMatrixAt(i, m))
    root.add(powder)
    // montinho de leite em pó
    const mound = new THREE.Mesh(geos.powderMound(), mat.powder())
    const { pos, q } = onDome(0.78, startA - 0.4, -0.02, rand, 0.2)
    mound.position.copy(pos)
    mound.quaternion.copy(q)
    root.add(mound)
  }

  root.add(cupShell())
  if (frost) root.add(frostDrops(rand, lite ? 60 : 120))
  if (label) root.add(cupLabel(label))

  return root
}

/** Libera apenas o que foi criado só para este copo (geometrias compartilhadas ficam). */
export function disposeCup(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh) return
    if (mesh.geometry && !mesh.geometry.userData.shared && mesh.userData.owned) mesh.geometry.dispose()
    if (mesh.userData.ownedMaterial) (mesh.material as THREE.Material).dispose()
  })
}

/* ------------------------------------------------------------------ */
/* Logo como textura circular                                           */
/* ------------------------------------------------------------------ */
let logoPromise: Promise<THREE.Texture> | null = null
export function loadLogoTexture(url = '/brand/logo.png') {
  if (logoPromise) return logoPromise
  logoPromise = new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const s = 512
      const c = document.createElement('canvas')
      c.width = c.height = s
      const ctx = c.getContext('2d')!
      ctx.beginPath()
      ctx.arc(s / 2, s / 2, s * 0.485, 0, Math.PI * 2)
      ctx.clip()
      ctx.drawImage(img, 0, 0, s, s)
      const tex = new THREE.CanvasTexture(c)
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = 8
      resolve(tex)
    }
    img.onerror = reject
    img.src = url
  })
  return logoPromise
}
