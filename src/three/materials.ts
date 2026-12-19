import * as THREE from 'three'

/* ------------------------------------------------------------------ */
/* Texturas procedurais (canvas) — nada é baixado da rede.             */
/* ------------------------------------------------------------------ */

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void, srgb = false) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  draw(ctx, size)
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 4
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Ruído fino e manchado: dá ao açaí a textura cremosa e levemente aerada. */
let _creamBump: THREE.Texture | null = null
export function creamBump() {
  if (_creamBump) return _creamBump
  _creamBump = canvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#808080'
    ctx.fillRect(0, 0, s, s)
    for (let i = 0; i < 2600; i++) {
      const x = Math.random() * s
      const y = Math.random() * s
      const r = Math.random() * 3.2 + 0.4
      const v = Math.floor(100 + Math.random() * 90)
      ctx.fillStyle = `rgba(${v},${v},${v},0.55)`
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
    // pequenos poros de ar
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = 'rgba(40,40,40,0.6)'
      ctx.beginPath()
      ctx.arc(Math.random() * s, Math.random() * s, Math.random() * 1.6 + 0.3, 0, Math.PI * 2)
      ctx.fill()
    }
  })
  _creamBump.repeat.set(3, 3)
  return _creamBump
}

let _crunchBump: THREE.Texture | null = null
function crunchBump() {
  if (_crunchBump) return _crunchBump
  _crunchBump = canvasTexture(128, (ctx, s) => {
    const img = ctx.createImageData(s, s)
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 60 + Math.random() * 160
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v
      img.data[i + 3] = 255
    }
    ctx.putImageData(img, 0, 0)
  })
  return _crunchBump
}

/** Face cortada do morango: vermelho na borda, rosado e claro no centro. */
let _strawberryCut: THREE.Texture | null = null
export function strawberryCutTexture() {
  if (_strawberryCut) return _strawberryCut
  _strawberryCut = canvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#d4172f'
      ctx.fillRect(0, 0, s, s)
      const g = ctx.createRadialGradient(s / 2, s * 0.55, s * 0.04, s / 2, s * 0.5, s * 0.5)
      g.addColorStop(0, '#fff3ef')
      g.addColorStop(0.35, '#ffb8bf')
      g.addColorStop(0.7, '#ef4b5c')
      g.addColorStop(1, '#c4102a')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, s, s)
      // veios
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'
      ctx.lineWidth = 2
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2
        ctx.beginPath()
        ctx.moveTo(s / 2, s * 0.52)
        ctx.lineTo(s / 2 + Math.cos(a) * s * 0.42, s * 0.52 + Math.sin(a) * s * 0.42)
        ctx.stroke()
      }
    },
    true,
  )
  return _strawberryCut
}

/** Face da rodela de banana: creme, com o centro e as sementinhas. */
let _bananaFace: THREE.Texture | null = null
export function bananaFaceTexture() {
  if (_bananaFace) return _bananaFace
  _bananaFace = canvasTexture(
    256,
    (ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
      g.addColorStop(0, '#f2e2a6')
      g.addColorStop(0.55, '#fbf0c8')
      g.addColorStop(0.92, '#f6e7ad')
      g.addColorStop(1, '#e3c77a')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, s, s)
      ctx.fillStyle = 'rgba(150,110,60,0.55)'
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2
        ctx.beginPath()
        ctx.ellipse(s / 2 + Math.cos(a) * s * 0.11, s / 2 + Math.sin(a) * s * 0.11, 4, 2.2, a, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.strokeStyle = 'rgba(200,170,100,0.5)'
      ctx.lineWidth = 2
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.4
        ctx.beginPath()
        ctx.moveTo(s / 2, s / 2)
        ctx.lineTo(s / 2 + Math.cos(a) * s * 0.18, s / 2 + Math.sin(a) * s * 0.18)
        ctx.stroke()
      }
    },
    true,
  )
  return _bananaFace
}

/** Lateral do Bis: faixas de wafer. */
let _wafer: THREE.Texture | null = null
function waferTexture() {
  if (_wafer) return _wafer
  _wafer = canvasTexture(
    128,
    (ctx, s) => {
      ctx.fillStyle = '#3a1c10'
      ctx.fillRect(0, 0, s, s)
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = '#e8c48a'
        ctx.fillRect(0, s * 0.2 + i * s * 0.17, s, s * 0.07)
      }
    },
    true,
  )
  return _wafer
}

/* ------------------------------------------------------------------ */
/* Materiais compartilhados                                            */
/* ------------------------------------------------------------------ */

const cache = new Map<string, THREE.Material>()
function memo<T extends THREE.Material>(key: string, make: () => T): T {
  let m = cache.get(key) as T | undefined
  if (!m) {
    m = make()
    cache.set(key, m)
  }
  return m
}

export const mat = {
  acai: () =>
    memo(
      'acai',
      () =>
        new THREE.MeshPhysicalMaterial({
          color: '#3b0b3f',
          roughness: 0.48,
          clearcoat: 0.4,
          clearcoatRoughness: 0.38,
          sheen: 0.18,
          sheenColor: new THREE.Color('#8a4cc4'),
          sheenRoughness: 0.55,
          bumpMap: creamBump(),
          bumpScale: 0.9,
          envMapIntensity: 0.8,
        }),
    ),
  acaiInner: () =>
    memo(
      'acaiInner',
      () =>
        new THREE.MeshPhysicalMaterial({
          color: '#300a3e',
          roughness: 0.42,
          clearcoat: 0.45,
          envMapIntensity: 0.9,
          bumpMap: creamBump(),
          bumpScale: 0.8,
        }),
    ),
  cup: () =>
    memo(
      'cup',
      () =>
        new THREE.MeshPhysicalMaterial({
          color: '#ffffff',
          roughness: 0.06,
          metalness: 0,
          transparent: true,
          opacity: 0.1,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
          ior: 1.45,
          specularIntensity: 1,
          side: THREE.DoubleSide,
          depthWrite: false,
          envMapIntensity: 1.6,
        }),
    ),
  cupRim: () =>
    memo(
      'cupRim',
      () =>
        new THREE.MeshPhysicalMaterial({
          color: '#ffffff',
          roughness: 0.1,
          transparent: true,
          opacity: 0.55,
          clearcoat: 1,
          depthWrite: false,
        }),
    ),
  drop: () =>
    memo(
      'drop',
      () =>
        new THREE.MeshPhysicalMaterial({
          color: '#ffffff',
          roughness: 0,
          transparent: true,
          opacity: 0.32,
          clearcoat: 1,
          clearcoatRoughness: 0,
          envMapIntensity: 2.5,
          depthWrite: false,
        }),
    ),
  glossy: (color: string, roughness = 0.14) =>
    memo(
      `glossy:${color}:${roughness}`,
      () => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 1, clearcoatRoughness: 0.08 }),
    ),
  cream: (color: string) =>
    memo(
      `cream:${color}`,
      () =>
        new THREE.MeshPhysicalMaterial({
          color,
          roughness: 0.55,
          clearcoat: 0.25,
          clearcoatRoughness: 0.5,
          sheen: 0.4,
          sheenColor: new THREE.Color('#ffffff'),
          bumpMap: creamBump(),
          bumpScale: 0.35,
        }),
    ),
  crunchy: (color: string) =>
    memo(
      `crunchy:${color}`,
      () =>
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.92,
          bumpMap: crunchBump(),
          bumpScale: 1.2,
          flatShading: true,
        }),
    ),
  matte: (color: string, roughness = 0.85) =>
    memo(`matte:${color}:${roughness}`, () => new THREE.MeshStandardMaterial({ color, roughness })),
  /** Material branco que recebe cor por instância (setColorAt). */
  instanceGlossy: () =>
    memo('instanceGlossy', () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.18, clearcoat: 1 })),
  gummy: () =>
    memo(
      'gummy',
      () =>
        new THREE.MeshPhysicalMaterial({
          color: '#ffffff',
          roughness: 0.25,
          transparent: true,
          opacity: 0.88,
          clearcoat: 1,
          sheen: 0.4,
        }),
    ),
  strawberrySkin: () =>
    memo(
      'strawberrySkin',
      () =>
        new THREE.MeshPhysicalMaterial({
          color: '#d3142e',
          roughness: 0.28,
          clearcoat: 0.8,
          clearcoatRoughness: 0.18,
          bumpMap: creamBump(),
          bumpScale: 0.25,
        }),
    ),
  strawberryCut: () =>
    memo(
      'strawberryCut',
      () =>
        new THREE.MeshPhysicalMaterial({
          map: strawberryCutTexture(),
          roughness: 0.35,
          clearcoat: 0.7,
          side: THREE.DoubleSide,
        }),
    ),
  leaf: () => memo('leaf', () => new THREE.MeshStandardMaterial({ color: '#3f8f2f', roughness: 0.6, side: THREE.DoubleSide })),
  seed: () => memo('seed', () => new THREE.MeshStandardMaterial({ color: '#f2c94c', roughness: 0.4 })),
  bananaSide: () =>
    memo('bananaSide', () => new THREE.MeshPhysicalMaterial({ color: '#f4e3a4', roughness: 0.45, clearcoat: 0.4 })),
  bananaFace: () =>
    memo(
      'bananaFace',
      () => new THREE.MeshPhysicalMaterial({ map: bananaFaceTexture(), roughness: 0.4, clearcoat: 0.5 }),
    ),
  wafer: () => memo('wafer', () => new THREE.MeshStandardMaterial({ map: waferTexture(), roughness: 0.7 })),
  metal: () =>
    memo(
      'metal',
      () => new THREE.MeshPhysicalMaterial({ color: '#d7d5de', metalness: 1, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
    ),
  powder: () => memo('powder', () => new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 1 })),
}
