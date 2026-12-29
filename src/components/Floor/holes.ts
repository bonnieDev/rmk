/**
 * The rabbit holes' picture: one canvas, one shader. Every hole is torn into
 * the steel, and its project's own picture spirals down it. Decorative; the
 * real buttons are in RabbitHoles.tsx.
 */
export interface HoleSpot {
  id: string
  /** center and radius, px, in the canvas's own space */
  x: number
  y: number
  r: number
  src?: string
  /** 0..1, where the crop of the picture sits */
  focus: [number, number]
}

// a power of two in all, so the shrinking copies can be smoothed (mipmaps)
const CELL = 256
const COLS = 8

const VERT = `
attribute vec2 p;
uniform vec2 uCanvas, uAt;
uniform float uR;
varying vec2 v;
void main() {
  v = p * 1.3;
  vec2 q = (uAt + v * uR) / uCanvas * 2.0 - 1.0;
  gl_Position = vec4(q.x, -q.y, 0.0, 1.0);
}`

const FRAG = `
precision highp float;
varying vec2 v;
uniform sampler2D uTex;
uniform vec2 uCell;
uniform float uHas, uSeed, uT, uOpen, uR, uShow;
const float TAU = 6.2831853;
float tri(float x) { return abs(fract(x) - 0.5) * 2.0; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec3 pic(vec2 q) {
  vec2 uv = clamp(q * 0.5 + 0.5, 0.03, 0.97);
  vec3 made = mix(vec3(0.03, 0.10, 0.20), mix(vec3(0.13, 0.83, 0.93), vec3(0.62, 0.70, 0.95), fract(uSeed * 3.7)),
    pow(tri(q.x * 1.4 + q.y * 0.6 + uSeed), 3.0));
  return mix(made, texture2D(uTex, (uCell + uv) / ${COLS}.0).rgb, uHas);
}
void main() {
  float a = atan(v.y, v.x) / TAU;
  float d = length(v);
  // the torn edge: uneven teeth, so no two holes match
  float ea = a + uSeed;
  float edge = 0.78 + 0.13 * tri(ea * 9.0) * tri(ea * 4.0 + 0.3) + 0.12 * tri(ea * 17.0 + 0.2) * tri(ea * 3.0);
  float px = 1.0 / uR;
  float r = d / edge;
  float inside = 1.0 - smoothstep(-px, px, d - edge);

  // three copies of the picture, each shrinking toward the bottom as it turns
  vec3 sum = vec3(0.0);
  float w = 0.0001;
  float turn = 3.4 * (1.0 - r) + 0.9 / (r + 0.35);
  for (int i = 0; i < 3; i++) {
    float ph = fract(uT * 0.09 + float(i) / 3.0 + uSeed);
    float s = 1.9 * pow(0.16, ph);
    vec2 q = rot(turn + ph * 2.2 + uT * 0.25) * v / s;
    float k = pow(sin(ph * 3.14159), 2.0) * (1.0 - smoothstep(0.8, 1.15, length(q)));
    sum += pic(q) * k;
    w += k;
  }
  vec3 col = sum / w * min(1.0, w * 2.5);

  // the walls: ridges winding down, lit from above
  float arm = 0.5 + 0.5 * sin(TAU * 3.0 * a + 6.5 * log(r + 0.03) + uT * 1.5);
  col *= 0.4 + 0.95 * arm;
  col += vec3(0.13, 0.83, 0.93) * pow(arm, 14.0) * 0.28 * r;
  // looked at, the picture unwinds so you can see it
  col = mix(col, pic(rot(0.7 * (1.0 - smoothstep(0.0, 1.0, uOpen))) * v * 1.08), uOpen * smoothstep(0.1, 0.42, r) * 0.92);
  col *= smoothstep(0.1, 0.8 - 0.35 * uOpen, r);

  // the lip: a lit edge, then a little shadow on the floor
  float lip = 1.0 - smoothstep(1.3 * px, 2.8 * px, abs(d - edge));
  float light = 0.55 + 0.45 * sin(TAU * (a + 0.12));
  vec3 rim = mix(vec3(0.10, 0.45, 0.55), vec3(0.13, 0.83, 0.93), max(light, uOpen));
  col = mix(col, rim, lip);
  float shade = (1.0 - inside) * 0.55 * (1.0 - smoothstep(edge, edge + 0.22, d));
  float alpha = max(max(inside, lip), shade);
  if (inside < 0.5 && lip < 0.01) col = vec3(0.0);
  gl_FragColor = vec4(col * alpha, alpha) * uShow;
}`

const DIPS = 4
/** a dip is over after this many seconds (the Kinedic Drop's ripple runs 1.7) */
const DIP_S = 1.7
/** how deep the floor is at a distance from where he landed: down, back up, and a ring going out */
const depth = (d: number, t: number) => {
  const late = t - d / 1500
  if (late <= 0 || t > DIP_S) return 0
  const spring = Math.exp(-3.2 * late) * Math.cos(8.5 * late) * Math.min(1, late / 0.11) * Math.min(1, (DIP_S - t) * 4)
  return spring * (0.8 * Math.exp((-d * d) / 80000) + 0.25 * Math.exp(-d / 520))
}

// the floor itself: brushed steel plates, so a dip has something to bend
const FLOOR = `
precision highp float;
varying vec2 v;
uniform vec2 uCanvas;
uniform vec4 uDips[${DIPS}];
uniform float uShow;
float hash(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 q) {
  vec2 i = floor(q), f = fract(q);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float depth(vec2 p) {
  float h = 0.0;
  for (int i = 0; i < ${DIPS}; i++) {
    vec4 q = uDips[i];
    float d = distance(p, q.xy), late = q.z - d / 1500.0;
    if (q.w > 0.0 && late > 0.0)
      h += q.w * exp(-3.2 * late) * cos(8.5 * late) * min(1.0, late / 0.11) * clamp((${DIP_S} - q.z) * 4.0, 0.0, 1.0)
        * (0.8 * exp(-d * d / 80000.0) + 0.25 * exp(-d / 520.0));
  }
  return h;
}
void main() {
  vec2 p = vec2(v.x * 0.5 + 0.5, 0.5 - v.y * 0.5) * uCanvas;
  float h = depth(p);
  vec2 slope = vec2(depth(p + vec2(4, 0)) - h, depth(p + vec2(0, 4)) - h) * 60.0;
  vec2 q = p - slope * 26.0;
  float brushed = noise(vec2(q.x * 0.012, q.y * 0.9)) * 0.6 + noise(vec2(q.x * 0.05, q.y * 2.0)) * 0.4;
  vec2 cell = abs(fract(q / 132.0) - 0.5) * 132.0;
  float seam = smoothstep(64.6, 65.8, max(cell.x, cell.y));
  vec3 col = vec3(0.030, 0.043, 0.062) + brushed * vec3(0.020, 0.026, 0.034);
  col += seam * vec3(0.035, 0.052, 0.072);
  // lit from the top: the near wall of a dip goes dark, the far one catches light
  col *= clamp(1.0 + slope.y * 1.1 + slope.x * 0.35, 0.25, 3.2) * (1.0 - 0.45 * clamp(h, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0) * uShow;
}`

const PLAIN = `
attribute vec2 p;
varying vec2 v;
void main() { v = p; gl_Position = vec4(p, 0.0, 1.0); }`

export interface HolesPainter {
  /** something heavy lands: the floor dips there and springs back */
  dip: (x: number, y: number, amount: number) => void
  /** where a point on the floor has moved to, and how much smaller it looks; null when the floor is at rest */
  bent: (x: number, y: number) => { x: number; y: number; s: number } | null
  layout: (spots: HoleSpot[], w: number, h: number) => void
  /** which hole is being looked at */
  look: (id: string | null) => void
  /** ms of swirl to add, how open the holes are (0..1), and an optional fall: into which hole, how far (0..1), and the point on screen it moves to */
  draw: (dt: number, open: number, view: [number, number], fall?: { id: string; k: number; x: number; y: number }) => void
  dispose: () => void
}

/** null where WebGL isn't available: the buttons then wear the pictures themselves */
export function paintHoles(canvas: HTMLCanvasElement, onPicture: () => void): HolesPainter | null {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  const build = (vert: string, frag: string) => {
    const prog = gl.createProgram()!
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      gl.attachShader(prog, s)
    }
    // both programs read the same one attribute
    gl.bindAttribLocation(prog, 0, 'p')
    gl.linkProgram(prog)
    return gl.getProgramParameter(prog, gl.LINK_STATUS) ? prog : null
  }
  const prog = build(VERT, FRAG)
  const ground = build(PLAIN, FLOOR)
  if (!prog || !ground) return null
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const u = Object.fromEntries(
    ['uCanvas', 'uAt', 'uR', 'uCell', 'uHas', 'uSeed', 'uT', 'uOpen', 'uShow'].map((n) => [n, gl.getUniformLocation(prog, n)]),
  )
  const g = Object.fromEntries(['uCanvas', 'uDips', 'uShow'].map((n) => [n, gl.getUniformLocation(ground, n)]))
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, CELL * COLS, CELL * COLS, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  for (const [k, val] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, val)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const scratch = document.createElement('canvas')
  scratch.width = scratch.height = CELL
  const pen = scratch.getContext('2d')!
  const loaded = new Set<string>()
  const asked = new Set<string>()
  const opened = new Map<string, number>()
  let spots: HoleSpot[] = []
  let looking: string | null = null
  let time = 0
  let box = { w: 1, h: 1, dpr: 1 }
  let dips: { x: number; y: number; t: number; a: number }[] = []
  const bent = (x: number, y: number) => {
    if (!dips.length) return null
    const to = { x, y, s: 1 }
    for (const q of dips) {
      const h = q.a * depth(Math.hypot(x - q.x, y - q.y), q.t)
      to.x += (q.x - x) * 0.26 * h
      to.y += (q.y - y) * 0.26 * h + 26 * h
      to.s -= 0.3 * h
    }
    return to
  }
  let dead = false

  const load = (s: HoleSpot, i: number) => {
    if (!s.src || asked.has(s.id)) return
    asked.add(s.id)
    const img = new Image()
    img.onload = () => {
      if (dead) return
      const side = Math.min(img.naturalWidth, img.naturalHeight)
      pen.drawImage(
        img,
        (img.naturalWidth - side) * s.focus[0],
        (img.naturalHeight - side) * s.focus[1],
        side,
        side,
        0,
        0,
        CELL,
        CELL,
      )
      gl.texSubImage2D(gl.TEXTURE_2D, 0, (i % COLS) * CELL, Math.floor(i / COLS) * CELL, gl.RGBA, gl.UNSIGNED_BYTE, scratch)
      gl.generateMipmap(gl.TEXTURE_2D)
      loaded.add(s.id)
      onPicture()
    }
    img.src = s.src
  }

  return {
    layout(next, w, h) {
      spots = next
      const dpr = Math.min(1.5, window.devicePixelRatio || 1)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      gl.viewport(0, 0, canvas.width, canvas.height)
      box = { w, h, dpr }
      spots.forEach(load)
    },
    dip(x, y, a) {
      dips = [...dips, { x, y, t: 0, a }].slice(-DIPS)
    },
    bent,
    look(id) {
      looking = id
    },
    draw(dt, open, view, fall) {
      time += dt / 1000
      dips.forEach((q) => (q.t += dt / 1000))
      dips = dips.filter((q) => q.t < DIP_S)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      // only the part of a long page that's on screen
      gl.enable(gl.SCISSOR_TEST)
      gl.scissor(0, Math.floor((box.h - view[1]) * box.dpr), canvas.width, Math.ceil((view[1] - view[0]) * box.dpr) + 1)
      gl.useProgram(ground)
      gl.uniform2f(g.uCanvas, box.w, box.h)
      const list = new Float32Array(DIPS * 4)
      dips.forEach((q, i) => list.set([q.x, q.y, q.t, q.a], i * 4))
      gl.uniform4fv(g.uDips, list)
      gl.uniform1f(g.uShow, Math.max(0, 1 - (fall?.k ?? 0) * 1.8))
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      gl.disable(gl.SCISSOR_TEST)
      gl.useProgram(prog)
      gl.uniform2f(u.uCanvas, box.w, box.h)
      const into = fall && spots.find((s) => s.id === fall.id)
      const k = fall?.k ?? 0
      // even steps of depth, so it feels like falling and not like a zoom
      const z = Math.exp(5.2 * k * k)
      spots.forEach((s, i) => {
        const was = opened.get(s.id) ?? 0
        const now = was + ((looking === s.id && !into ? 1 : 0) - was) * (dt ? Math.min(1, dt / 170) : 1)
        opened.set(s.id, now)
        // they tear open one after another
        const grow = Math.min(1, Math.max(0, open * 1.9 - (((i * 7) % spots.length) / spots.length) * 0.9))
        let { x, y } = s
        if (into && fall) {
          const m = Math.min(1, k * 1.5)
          x = into.x + (fall.x - into.x) * m * m * (3 - 2 * m) + (s.x - into.x) * z
          y = into.y + (fall.y - into.y) * m * m * (3 - 2 * m) + (s.y - into.y) * z
        }
        const moved = into ? null : bent(x, y)
        if (moved) ({ x, y } = moved)
        const r = (moved?.s ?? 1) * s.r * (1 - (1 - grow) ** 3) * z * (1 + 0.05 * now)
        if (r < 1 || y + r * 1.3 < view[0] || y - r * 1.3 > view[1]) return
        gl.uniform2f(u.uAt, x, y)
        gl.uniform1f(u.uR, r)
        gl.uniform2f(u.uCell, i % COLS, Math.floor(i / COLS))
        gl.uniform1f(u.uHas, loaded.has(s.id) ? 1 : 0)
        gl.uniform1f(u.uSeed, (i * 0.381966) % 1)
        gl.uniform1f(u.uT, time * (0.85 + ((i * 5) % 7) * 0.05) + k * k * 5)
        gl.uniform1f(u.uOpen, now)
        gl.uniform1f(u.uShow, into && into !== s ? Math.max(0, 1 - k * 1.6) : 1)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      })
    },
    dispose() {
      dead = true
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
