import { STICKER, VERT } from './sticker'
import { worldFrag, type WorldName } from './worlds'

/**
 * One WebGL context lights every world on the page, then each result is copied
 * into that world's own canvas. It draws only when something changed (a scroll,
 * a finger, a picture developing), so a page at rest costs nothing.
 */
export interface WorldItem {
  canvas: HTMLCanvasElement
  /** the picture area to leave open; null = the world fills everything */
  hole: () => HTMLElement | null
  img?: HTMLImageElement | null
  world: WorldName
  seed: number
  /** gloss and the print-in effect over the picture (not over live demos) */
  gloss: boolean
}
interface Item extends WorldItem {
  visible: boolean
  born: number
  tex: WebGLTexture | null
}

/** How long a picture takes to come into register */
const DEVELOP_MS = 1500
const MAX_DPR = 1.5
const MAX_TEX = 1024

const items = new Set<Item>()
let gl: WebGLRenderingContext | null | undefined
let glCanvas: HTMLCanvasElement
type Uniforms = Record<string, WebGLUniformLocation | null>
let u: Uniforms = {}
/** each world's program, built the first time it's needed; null = it failed */
const programs = new Map<WorldName, { prog: WebGLProgram; u: Uniforms } | null>()
let raf = 0
const aim = { x: 0, y: 0 }
const now = { x: 0, y: 0 }
let calm = false
let io: IntersectionObserver | null = null
let listening = false

function start(): boolean {
  if (gl !== undefined) return !!gl
  glCanvas = document.createElement('canvas')
  gl = glCanvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true })
  if (!gl) return false
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  // the browser took the graphics memory back: the plain steel shows instead
  glCanvas.addEventListener('webglcontextlost', () => {
    gl = null
    items.forEach((it) => (it.canvas.width = 0))
  })
  return true
}

function selectWorld(g: WebGLRenderingContext, name: WorldName): boolean {
  let p = programs.get(name)
  if (p === undefined) {
    const prog = g.createProgram()!
    for (const [type, src] of [
      [g.VERTEX_SHADER, VERT],
      [g.FRAGMENT_SHADER, name === 'sticker' ? STICKER : worldFrag(name)],
    ] as const) {
      const s = g.createShader(type)!
      g.shaderSource(s, src)
      g.compileShader(s)
      if (import.meta.env.DEV && !g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(name, g.getShaderInfoLog(s))
      g.attachShader(prog, s)
    }
    g.bindAttribLocation(prog, 0, 'a')
    g.linkProgram(prog)
    p = g.getProgramParameter(prog, g.LINK_STATUS)
      ? {
          prog,
          u: Object.fromEntries(
            ['uR', 'uOrigin', 'uDpr', 'uTilt', 'uHole', 'uCover', 'uReveal', 'uTex', 'uGloss', 'uSeed'].map((n) => [
              n,
              g.getUniformLocation(prog, n),
            ]),
          ),
        }
      : null
    programs.set(name, p)
  }
  if (!p) return false
  g.useProgram(p.prog)
  u = p.u
  return true
}

function texture(it: Item) {
  const img = it.img
  if (!gl || it.tex || !img?.complete || !img.naturalWidth) return
  const k = Math.min(1, MAX_TEX / Math.max(img.naturalWidth, img.naturalHeight))
  const c = document.createElement('canvas')
  c.width = Math.round(img.naturalWidth * k)
  c.height = Math.round(img.naturalHeight * k)
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  const t = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, t)
  try {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c)
  } catch {
    // a picture from another site can't be read; it fades up from its world instead
    gl.deleteTexture(t)
    it.img = null
    return
  }
  for (const [k2, v] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
  ] as const)
    gl.texParameteri(gl.TEXTURE_2D, k2, v)
  it.tex = t
}

function draw(it: Item, t: number): boolean {
  if (!gl) return false
  const { canvas } = it
  const w = canvas.offsetWidth
  const h = canvas.offsetHeight
  if (!w || !h) return false
  if (!selectWorld(gl, it.world)) return false
  // only the sticker prints the picture itself
  if (it.world === 'sticker') texture(it)
  // hold the first frame until the picture is here to print
  if (it.img && !it.img.complete) it.born = t
  const reveal = calm || !it.gloss ? 1 : Math.min(1, (t - it.born) / DEVELOP_MS)

  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
  const pw = Math.round(w * dpr)
  const ph = Math.round(h * dpr)
  if (glCanvas.width < pw) glCanvas.width = pw
  if (glCanvas.height < ph) glCanvas.height = ph
  gl.viewport(0, 0, pw, ph)

  // layout boxes, not screen boxes, so a camera on the move can't skew them
  let x = 0
  let y = 0
  let hw = 0
  let hh = 0
  const hole = it.hole()
  if (hole) {
    hw = hole.offsetWidth
    hh = hole.offsetHeight
    const a = canvas.getBoundingClientRect()
    const b = hole.getBoundingClientRect()
    const k = a.width / w || 1
    x = (b.left - a.left) / k
    y = (b.top - a.top) / k
  }
  let cover = [1, 1, 0, 0]
  if (it.img?.naturalWidth && hw) {
    const ia = it.img.naturalWidth / it.img.naturalHeight
    const ha = hw / hh
    const sx = Math.min(1, ha / ia)
    const sy = Math.min(1, ia / ha)
    const [fx, fy] = getComputedStyle(it.img).objectPosition.split(' ').map((v) => parseFloat(v) / 100)
    cover = [sx, sy, (1 - sx) * (fx || 0), (1 - sy) * (fy || 0)]
  }

  // where it sits on the screen is its angle to the light
  const r = canvas.getBoundingClientRect()
  const seat = calm ? 0 : (r.top + r.height / 2) / window.innerHeight - 0.5
  if (it.tex) gl.bindTexture(gl.TEXTURE_2D, it.tex)
  gl.uniform2f(u.uR, w, h)
  gl.uniform2f(u.uOrigin, canvas.offsetLeft, canvas.offsetTop)
  gl.uniform1f(u.uDpr, dpr)
  gl.uniform2f(u.uTilt, now.x, now.y * 0.25 + seat * 0.7)
  gl.uniform4f(u.uHole, x, y, hw, hh)
  gl.uniform4f(u.uCover, cover[0], cover[1], cover[2], cover[3])
  gl.uniform1f(u.uReveal, reveal)
  gl.uniform1f(u.uTex, it.tex ? 1 : 0)
  gl.uniform1f(u.uGloss, it.gloss ? 1 : 0)
  gl.uniform1f(u.uSeed, it.seed)
  gl.drawArrays(gl.TRIANGLES, 0, 3)

  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw
    canvas.height = ph
  }
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, pw, ph)
  ctx.drawImage(glCanvas, 0, glCanvas.height - ph, pw, ph, 0, 0, pw, ph)
  return reveal < 1
}

function frame(t: number) {
  raf = 0
  now.x += (aim.x - now.x) * 0.14
  now.y += (aim.y - now.y) * 0.14
  let busy = Math.hypot(aim.x - now.x, aim.y - now.y) > 0.004
  items.forEach((it) => {
    if (it.visible && draw(it, t)) busy = true
  })
  if (busy) wake()
}

/** Something moved: draw the next frame */
export function wake() {
  if (!raf && gl) raf = requestAnimationFrame(frame)
}

function listen() {
  if (listening) return
  listening = true
  const still = window.matchMedia('(prefers-reduced-motion: reduce)')
  calm = still.matches
  still.addEventListener('change', () => {
    calm = still.matches
    aim.x = aim.y = 0
    wake()
  })
  document.addEventListener('scroll', () => !calm && wake(), { capture: true, passive: true })
  window.addEventListener('resize', wake)
  const point = (x: number, y: number) => {
    if (calm) return
    aim.x = x / window.innerWidth - 0.5
    aim.y = y / window.innerHeight - 0.5
    wake()
  }
  window.addEventListener('pointermove', (e) => point(e.clientX, e.clientY), { passive: true })
  window.addEventListener('touchmove', (e) => point(e.touches[0].clientX, e.touches[0].clientY), { passive: true })
}

export function addWorld(input: WorldItem): () => void {
  if (!start()) return () => {}
  listen()
  const it: Item = { ...input, visible: false, born: 0, tex: null }
  items.add(it)
  io ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const hit = [...items].find((i) => i.canvas === e.target)
        if (!hit) continue
        if (e.isIntersecting && !hit.visible) hit.born = performance.now() + 120
        hit.visible = e.isIntersecting
      }
      wake()
    },
    { threshold: 0.06 },
  )
  io.observe(it.canvas)
  const ro = new ResizeObserver(wake)
  ro.observe(it.canvas)
  it.img?.addEventListener('load', wake)
  return () => {
    io?.unobserve(it.canvas)
    ro.disconnect()
    it.img?.removeEventListener('load', wake)
    if (it.tex) gl?.deleteTexture(it.tex)
    items.delete(it)
  }
}
