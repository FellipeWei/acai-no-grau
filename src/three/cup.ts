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

/* ------------------------------------------------------------------ */
/* Recipientes                                                         */
/* ------------------------------------------------------------------ */

export type Vessel = 'copo' | 'lata' | 'pote'

type Dims = {
  H: number
  R0: number
  R1: number
  FILL: number
  DOME: number
  /** Redemoinho de açaí no topo. */
  swirl: boolean
  /** Lata: fechada com tampa de alumínio, sem topo à mostra. */
  sealed: boolean
  label: { y0: number; y1: number; w: number }
}

const VESSELS: Record<Vessel, Dims> = {
  copo: { H: 2.4, R0: 0.74, R1: 1.0, FILL: 2.3, DOME: 0.14, swirl: false, sealed: false, label: { y0: 1.5, y1: 2.22, w: 0.8 } },
  pote: { H: 1.3, R0: 1.08, R1: 1.32, FILL: 1.22, DOME: 0.12, swirl: false, sealed: false, label: { y0: 0.22, y1: 0.98, w: 0.62 } },
  lata: { H: 2.25, R0: 0.8, R1: 0.8, FILL: 2.2, DOME: 0, swirl: false, sealed: true, label: { y0: 0.75, y1: 1.6, w: 1.1 } },
}

/** Medidas do copo padrão (usadas pelas cenas para enquadrar). */
export const CUP = VESSELS.copo

/** Altura aproximada do conjunto (recipiente + topo), para centralizar. */
export function vesselHeight(v: Vessel) {
  const d = VESSELS[v]
  return d.sealed ? d.H + 0.1 : d.FILL + d.DOME + (d.swirl ? 0.75 : 0.15)
}

/*
 * As funções abaixo leem `D`, o recipiente sendo montado agora.
 * buildCup é síncrono, então troca `D` no início e restaura no fim.
 */
let D: Dims = VESSELS.copo
export const cupR = (y: number) => D.R0 + ((D.R1 - D.R0) * y) / D.H
const domeR = () => cupR(D.FILL) - 0.025
/** Perfil de "bola" bem servida: sobe rápido na borda e arredonda no alto. */
const domeY = (r: number) => D.FILL + D.DOME * Math.pow(Math.max(0, 1 - (r / domeR()) ** 2), 0.5)
const domeSlope = (r: number) => (domeY(r + 0.01) - domeY(r - 0.01)) / 0.02

export type CupBase = 'tradicional' | 'ninho' | 'morango'

export type CupOptions = {
  toppings: VisualKey[]
  base?: CupBase
  vessel?: Vessel
  /** Gotas de condensação no recipiente. */
  frost?: boolean
  /** Textura do selo (logo) aplicada no recipiente. */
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
/* Casca do recipiente                                                 */
/* ------------------------------------------------------------------ */

function shell() {
  const grp = new THREE.Group()
  const outer: THREE.Vector2[] = []
  const wall = 0.022
  outer.push(new THREE.Vector2(0, 0))
  outer.push(new THREE.Vector2(D.R0 - 0.04, 0))
  outer.push(new THREE.Vector2(D.R0, 0.03))
  for (let i = 1; i <= 12; i++) {
    const y = (i / 12) * D.H
    outer.push(new THREE.Vector2(cupR(y), y))
  }
  // borda enrolada
  outer.push(new THREE.Vector2(D.R1 + 0.03, D.H + 0.01))
  outer.push(new THREE.Vector2(D.R1 + 0.035, D.H + 0.04))
  outer.push(new THREE.Vector2(D.R1 + 0.01, D.H + 0.055))
  outer.push(new THREE.Vector2(D.R1 - wall, D.H + 0.03))
  for (let i = 12; i >= 1; i--) {
    const y = (i / 12) * D.H
    outer.push(new THREE.Vector2(cupR(y) - wall, y))
  }
  outer.push(new THREE.Vector2(0, wall))
  const body = new THREE.Mesh(new THREE.LatheGeometry(outer, 72), mat.cup())
  body.renderOrder = 10
  body.userData.owned = true
  grp.add(body)

  if (D.sealed) {
    grp.add(canLid())
    return grp
  }

  const rim = new THREE.Mesh(new THREE.TorusGeometry(D.R1 + 0.012, 0.024, 10, 72), mat.cupRim())
  rim.rotation.x = Math.PI / 2
  rim.position.y = D.H + 0.03
  rim.renderOrder = 11
  rim.userData.owned = true
  grp.add(rim)
  return grp
}

/** Tampa de alumínio da lata, com anel de abertura. */
function canLid() {
  const grp = new THREE.Group()
  const metal = mat.metal()
  const top = D.H + 0.03
  // borda recravada
  const seam = new THREE.Mesh(new THREE.TorusGeometry(D.R1 + 0.005, 0.045, 14, 72), metal)
  seam.rotation.x = Math.PI / 2
  seam.position.y = top
  // painel levemente rebaixado
  const panel = new THREE.Mesh(new THREE.CylinderGeometry(D.R1 - 0.02, D.R1 - 0.02, 0.04, 72), metal)
  panel.position.y = top - 0.02
  // anel de puxar
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 10, 32), metal)
  ring.rotation.x = Math.PI / 2
  ring.scale.set(1, 1.35, 1)
  ring.position.set(0, top + 0.02, 0.22)
  const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 20), metal)
  rivet.position.set(0, top + 0.01, 0.06)
  const score = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.008, 6, 40, Math.PI * 1.1), metal)
  score.rotation.x = Math.PI / 2
  score.rotation.z = -Math.PI * 0.05
  score.position.set(0, top + 0.002, 0.28)
  // fundo prateado
  const foot = new THREE.Mesh(new THREE.TorusGeometry(D.R0 - 0.02, 0.03, 10, 72), metal)
  foot.rotation.x = Math.PI / 2
  foot.position.y = 0.03
  ;[seam, panel, ring, rivet, score, foot].forEach((m) => {
    m.userData.owned = true
    grp.add(m)
  })
  return grp
}

/** Gotículas de condensação: é o que faz o recipiente parecer gelado. */
function frostDrops(rand: Rand, count: number) {
  const geo = new THREE.SphereGeometry(1, 10, 6)
  const mesh = new THREE.InstancedMesh(geo, mat.drop(), count)
  mesh.userData.owned = true
  const m = new THREE.Matrix4()
  for (let i = 0; i < count; i++) {
    const y = range(rand, 0.15, D.H - 0.12)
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

/** Selo com o logo, curvado acompanhando o recipiente. */
function label(tex: THREE.Texture) {
  const { y0, y1, w } = D.label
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
/* Conteúdo: camadas visíveis pelo recipiente transparente              */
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

function floorDisc(material: THREE.Material) {
  const floor = new THREE.Mesh(new THREE.CircleGeometry(D.R0 - 0.03, 48), material)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0.035
  floor.userData.owned = true
  return floor
}

function layers(base: CupBase, rand: Rand, lite: boolean) {
  const grp = new THREE.Group()
  const acai = mat.acaiInner()
  grp.add(floorDisc(acai))
  const cream = mat.cream(BASE_BAND[base])

  // Lata: faixas alternadas de açaí e creme, como no açaí com ninho
  if (D.sealed) {
    // alturas irregulares: açaí mais grosso, creme mais fino
    const weights = [1.5, 0.55, 1.15, 0.7, 1.35, 0.45, 1.6]
    const sum = weights.reduce((a, b) => a + b, 0)
    let y = 0.03
    weights.forEach((w, i) => {
      const h = ((D.FILL - 0.03) * w) / sum
      grp.add(band(y, y + h, i % 2 ? cream : acai))
      y += h
    })
    const cap = new THREE.Mesh(new THREE.CircleGeometry(D.R1 - 0.03, 48), acai)
    cap.rotation.x = -Math.PI / 2
    cap.position.y = D.FILL
    cap.userData.owned = true
    grp.add(cap)
    return grp
  }

  const f = D.FILL
  const creamY = f * 0.45
  const creamTop = creamY + f * (base === 'tradicional' ? 0.06 : 0.1)
  const crunchTop = creamTop + f * 0.07
  grp.add(band(0.03, creamY, acai))
  grp.add(band(creamY, creamTop, cream))
  grp.add(band(creamTop, crunchTop, mat.crunchy('#b77a37')))
  grp.add(band(crunchTop, f, acai))

  // grânulos de granola encostados na parede, dando a camada crocante
  if (!lite) {
    const n = Math.round(90 * (D.R1 / 1))
    const ts: THREE.Matrix4[] = []
    for (let i = 0; i < n; i++) {
      const y = range(rand, creamTop + 0.01, crunchTop - 0.01)
      const a = rand() * Math.PI * 2
      const r = cupR(y) - 0.1
      ts.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6)),
          new THREE.Vector3().setScalar(range(rand, 0.5, 0.75)),
        ),
      )
    }
    grp.add(scatterMesh('granola', ts, rand))
  }
  return grp
}

const SWIRL = { r0: 0.6, rise: 0.62, turns: 2.35, tube0: 0.21, tube1: 0.07 }

/** Domo de açaí (com o redemoinho cremoso no copo). */
function acaiTop() {
  const grp = new THREE.Group()
  const DR = domeR()
  const prof: THREE.Vector2[] = []
  const N = 26
  for (let i = 0; i <= N; i++) {
    const r = DR * (1 - i / N)
    prof.push(new THREE.Vector2(r, domeY(r)))
  }
  prof.unshift(new THREE.Vector2(DR, D.FILL - 0.04))
  const domeGeo = new THREE.LatheGeometry(prof, 72)
  // ondulação leve de açaí servido de colher
  const p = domeGeo.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const z = p.getZ(i)
    const r = Math.hypot(x, z)
    if (r > DR * 0.92) continue
    const a = Math.atan2(z, x)
    const k = 1 - r / DR
    p.setY(i, p.getY(i) + (Math.sin(a * 3 + r * 5) * 0.025 + Math.sin(a * 5 - r * 7) * 0.015) * k)
  }
  domeGeo.computeVertexNormals()
  const dome = new THREE.Mesh(domeGeo, mat.acai())
  dome.userData.owned = true
  grp.add(dome)

  let swirlBase = 0
  if (D.swirl) {
    const { geo, tip } = swirlGeometry({ r0: SWIRL.r0, r1: 0.05, rise: SWIRL.rise, turns: SWIRL.turns, tube0: SWIRL.tube0, tube1: SWIRL.tube1 })
    const swirl = new THREE.Mesh(geo, mat.acai())
    const tipM = new THREE.Mesh(tip, mat.acai())
    swirlBase = domeY(SWIRL.r0) + 0.06
    swirl.position.y = tipM.position.y = swirlBase
    swirl.userData.owned = tipM.userData.owned = true
    grp.add(swirl, tipM)
  }
  return { grp, swirlBase }
}

/* ------------------------------------------------------------------ */
/* Caldas: fio em espiral sobre o topo e escorrendo pelo recipiente      */
/* ------------------------------------------------------------------ */

function syrupMesh(key: VisualKey, rand: Rand, offset: number, swirlBase: number) {
  const color = SYRUP_COLORS[key]!
  const material = key === 'leiteCondensado' ? mat.glossy(color, 0.22) : mat.glossy(color, 0.1)
  const grp = new THREE.Group()
  const DR = domeR()
  const pts: THREE.Vector3[] = []
  const turns = D.swirl ? 2.2 : 2.8
  const N = 110
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const a = offset + t * turns * Math.PI * 2
    const r = DR * (0.94 - t * 0.8) + Math.sin(t * 40 + offset) * 0.05
    let y = domeY(r) + 0.035
    if (D.swirl && r < SWIRL.r0 + 0.02) {
      const k = 1 - (r - 0.05) / (SWIRL.r0 - 0.03)
      y = Math.max(y, swirlBase + k * SWIRL.rise + 0.22 * (1 - k * 0.6))
    }
    pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r))
  }
  const curve = new THREE.CatmullRomCurve3(pts)
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 300, 0.032, 8, false), material)
  tube.userData.owned = true
  grp.add(tube)

  // escorridos pela lateral externa
  const drips = 4
  for (let i = 0; i < drips; i++) {
    const a = offset + (i / drips) * Math.PI * 2 + range(rand, -0.3, 0.3)
    const len = range(rand, 0.25, Math.min(0.75, D.H * 0.45))
    const dPts: THREE.Vector3[] = []
    for (let j = 0; j <= 8; j++) {
      const t = j / 8
      const y = D.H + 0.05 - t * len
      const r = (y > D.H ? D.R1 + 0.03 : cupR(y) + 0.03) + Math.sin(t * 3) * 0.004
      dPts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r))
    }
    dPts.unshift(new THREE.Vector3(Math.cos(a) * (D.R1 - 0.1), D.FILL + 0.04, Math.sin(a) * (D.R1 - 0.1)))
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

function makePiece(key: VisualKey, rand: Rand): { obj: THREE.Object3D; lift: number } {
  switch (key) {
    case 'morango': {
      const s = makeStrawberry(rand, true)
      s.scale.setScalar(0.62)
      // meia fruta deitada com o corte para cima e a ponta para fora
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
  const { toppings, base = 'tradicional', frost = true, label: labelTex = null, lite = false, vessel = 'copo' } = opts
  const prev = D
  D = VESSELS[vessel]
  try {
    return assemble(toppings, base, frost, labelTex, lite, opts.seed ?? hashString(toppings.join('|') + base + vessel))
  } finally {
    D = prev
  }
}

function assemble(toppings: VisualKey[], base: CupBase, frost: boolean, labelTex: THREE.Texture | null, lite: boolean, seed: number) {
  const rand = rng(seed)
  const root = new THREE.Group()
  root.name = 'acai-vessel'
  root.add(layers(base, rand, lite))

  if (!D.sealed) {
    const { grp: top, swirlBase } = acaiTop()
    root.add(top)
    addToppings(root, toppings, rand, swirlBase, lite)
  }

  root.add(shell())
  if (frost) root.add(frostDrops(rand, Math.round((lite ? 60 : 120) * (D.R1 * D.H) / 2.4)))
  if (labelTex) root.add(label(labelTex))
  return root
}

function addToppings(root: THREE.Group, toppings: VisualKey[], rand: Rand, swirlBase: number, lite: boolean) {
  const DR = domeR()
  const area = (DR / 0.975) ** 2
  // faixa onde os complementos ficam: em volta do redemoinho ou o topo todo
  const rIn = D.swirl ? 0.62 : 0.22
  const decor = toppings.filter((k) => !isSyrup(k) && k !== 'leitePo')
  const syrups = toppings.filter(isSyrup)
  const hasPowder = toppings.includes('leitePo')

  const n = Math.max(decor.length, 1)
  const startA = rand() * Math.PI * 2
  decor.forEach((key, i) => {
    const a0 = startA + (i / n) * Math.PI * 2
    const span = (Math.PI * 2) / n
    if (isCream(key)) {
      const d = makeDollop(key, (n > 4 ? 0.95 : 1.15) * (D.swirl ? 1 : 1.2))
      const { pos, q } = onDome(DR * (D.swirl ? 0.76 : 0.55), a0 + span / 2, 0, rand, 0.3)
      d.position.copy(pos)
      d.quaternion.copy(q)
      root.add(d)
      return
    }
    if (isScatter(key)) {
      const def = SCATTER[key]!
      const count = Math.round(def.density * span * (lite ? 0.6 : 1) * area * (D.swirl ? 1 : 1.5))
      const ts: THREE.Matrix4[] = []
      for (let j = 0; j < count; j++) {
        const r = DR * range(rand, rIn, 0.97)
        const a = a0 + range(rand, 0.05, 0.95) * span
        const s = range(rand, def.scale[0], def.scale[1])
        const { pos, q } = onDome(r, a, 0.03 * s, rand, 2)
        ts.push(new THREE.Matrix4().compose(pos, q, new THREE.Vector3(s, s, s)))
      }
      root.add(scatterMesh(key, ts, rand))
      return
    }
    const count = Math.max(2, Math.round((PIECE_COUNT[key] ?? 3) * Math.min(1.4, span / (Math.PI / 2)) * area))
    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) / count
      // no pote, as frutas se espalham em duas fileiras
      const ring = D.swirl ? 0 : j % 2
      const r = DR * (D.swirl ? range(rand, 0.7, 0.88) : ring ? range(rand, 0.35, 0.5) : range(rand, 0.68, 0.84))
      const a = a0 + (0.1 + t * 0.8) * span
      const { obj, lift } = makePiece(key, rand)
      const { pos, q, radial } = onDome(r, a, lift, rand, 0.6)
      obj.position.copy(pos)
      obj.quaternion.copy(q)
      if (key === 'morango') obj.lookAt(pos.clone().add(radial).add(new THREE.Vector3(0, -0.35, 0)))
      if (key === 'banana') {
        obj.lookAt(pos.clone().add(radial.clone().multiplyScalar(0.6)).add(new THREE.Vector3(0, 1, 0)))
        obj.rotateX(Math.PI / 2)
      }
      root.add(obj)
    }
  })

  syrups.forEach((key, i) => root.add(syrupMesh(key, rand, i * 1.7 + startA, swirlBase)))

  if (hasPowder) {
    const count = Math.round((lite ? 160 : 420) * (D.swirl ? 1 : area))
    const ts: THREE.Matrix4[] = []
    for (let j = 0; j < count; j++) {
      let pos: THREE.Vector3
      if (D.swirl && rand() < 0.45) {
        const t = rand()
        const a = t * SWIRL.turns * Math.PI * 2
        const r = SWIRL.r0 + (0.05 - SWIRL.r0) * Math.pow(t, 0.9)
        const k = SWIRL.tube0 + (SWIRL.tube1 - SWIRL.tube0) * Math.pow(t, 1.3)
        pos = new THREE.Vector3(Math.cos(a) * r, swirlBase + t * SWIRL.rise + k * 0.82, Math.sin(a) * r)
        pos.x += range(rand, -k, k) * 0.5
        pos.z += range(rand, -k, k) * 0.5
      } else {
        const r = DR * Math.sqrt(range(rand, D.swirl ? 0.3 : 0.01, 0.95))
        pos = onDome(r, rand() * Math.PI * 2, 0.012, rand).pos
      }
      const s = range(rand, 0.6, 1.5)
      ts.push(new THREE.Matrix4().compose(pos, new THREE.Quaternion(), new THREE.Vector3(s, s, s)))
    }
    const powder = new THREE.InstancedMesh(geos.powderGrain(), mat.powder(), count)
    ts.forEach((m, i) => powder.setMatrixAt(i, m))
    root.add(powder)
    const mound = new THREE.Mesh(geos.powderMound(), mat.powder())
    const { pos, q } = onDome(DR * 0.8, startA - 0.4, -0.02, rand, 0.2)
    mound.position.copy(pos)
    mound.quaternion.copy(q)
    root.add(mound)
  }
}

/** Libera apenas o que foi criado só para este recipiente (geometrias compartilhadas ficam). */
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
