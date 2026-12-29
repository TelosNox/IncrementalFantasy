// Pixel painting for the journey: sprites, places, the Meteor. Taken over from the pitch (docs/pitch/index.html).
// All coordinates are game pixels; feet stand on GROUND, scenes are composed for x from 0 to 448.

const files = import.meta.glob<string>('./art/*.png', { eager: true, query: '?url', import: 'default' })
export const art = (name: string): string => files[`./art/${name}.png`]

const images = new Map<string, HTMLImageElement>()
for (const [path, url] of Object.entries(files)) {
  const img = new Image()
  img.src = url
  images.set(path.slice(6, -4), img)
}
const ready = (name: string): HTMLImageElement | null => {
  const img = images.get(name)
  return img?.complete && img.naturalWidth ? img : null
}

export const GROUND = 236
export const TAU = Math.PI * 2
export const clamp = (x: number, a = 0, b = 1): number => Math.max(a, Math.min(b, x))
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t
export const part = (t: number, a: number, b: number): number => clamp((t - a) / (b - a))
export const smooth = (x: number): number => ((x = clamp(x)), x * x * (3 - 2 * x))
export const easeOut = (x: number): number => 1 - (1 - clamp(x)) ** 3
export const easeIn = (x: number): number => clamp(x) ** 3
export const pop = (x: number): number => ((x = clamp(x)), 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2)
export const noise = (i: number, j = 0): number => {
  const s = Math.sin(i * 127.1 + j * 311.7 + 9.7) * 43758.5453
  return s - Math.floor(s)
}
export const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** The visible part of the picture. */
export interface View { left: number; top: number; width: number; height: number }
export let c: CanvasRenderingContext2D
export let view: View = { left: 0, top: 0, width: 448, height: 256 }

/** Everything drawn in `paint` lands on this canvas. */
export function onCanvas(ctx: CanvasRenderingContext2D, v: View, paint: () => void): void {
  c = ctx
  view = v
  c.setTransform(ctx.canvas.width / v.width, 0, 0, ctx.canvas.height / v.height, 0, 0)
  c.imageSmoothingEnabled = false
  c.globalAlpha = 1
  c.save()
  c.translate(-v.left, -v.top)
  paint()
  c.restore()
}

export function box(x: number, y: number, w: number, h: number, color: string): void {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}
export function oval(x: number, y: number, rx: number, ry: number, color: string): void {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU)
  c.fill()
}
/** Covers the whole picture. */
export function veil(color: string, alpha = 1): void {
  if (alpha <= 0) return
  c.save()
  c.globalAlpha = clamp(alpha)
  box(view.left - 40, view.top - 40, view.width + 80, view.height + 80, color)
  c.restore()
}
export function shake(a: number, t: number): void {
  if (a > 0 && !calm) c.translate(Math.round((noise(Math.floor(t * 30)) - 0.5) * a * 2), Math.round((noise(Math.floor(t * 30), 3) - 0.5) * a * 2))
}

export interface SpriteOptions {
  flip?: boolean
  turn?: number
  alpha?: number
  /** Stretch. */
  sx?: number
  sy?: number
  /** Turns around the middle instead of the feet. */
  mid?: boolean
  /** Cap and mustache. */
  hat?: boolean
  /** Height above the ground. */
  up?: number
  noShadow?: boolean
}

/** Where cap and mustache go: x and y of the cap, x and y of the mustache. */
const HEAD: Record<string, [number, number, number, number]> = {
  claude: [29, 31, 30, 51], bare: [29, 31, 30, 51], barrel: [32, 15, 32, 40], tofa: [32, 21, 33, 39], airis: [32, 27, 32, 37],
  herring: [40, 30, 45, 45], wifi: [27, 33, 28, 49], vincent: [32, 10, 33, 46], cider: [30, 17, 30, 37],
}

export function sprite(name: string, x: number, y: number, s = 1, o: SpriteOptions = {}): void {
  const g = ready(name)
  if (!g) return
  const w = g.width * s * (o.sx ?? 1)
  const h = g.height * s * (o.sy ?? 1)
  c.save()
  if (o.alpha !== undefined) c.globalAlpha *= clamp(o.alpha)
  c.translate(Math.round(x), Math.round(y - (o.up ?? 0)))
  if (o.turn) c.rotate(o.turn)
  if (o.flip) c.scale(-1, 1)
  c.drawImage(g, Math.round(-w / 2), Math.round(o.mid ? -h / 2 : -h), Math.round(w), Math.round(h))
  const head = o.hat ? HEAD[name] : undefined
  const cap = ready('cap')
  const stache = ready('stache')
  if (head && cap && stache) {
    const X = (q: number) => (q - 32) * s
    const Y = (q: number) => (q - g.height) * s
    c.drawImage(cap, Math.round(X(head[0]) - (cap.width * s) / 2), Math.round(Y(head[1]) - cap.height * s), cap.width * s, cap.height * s)
    c.drawImage(stache, Math.round(X(head[2]) - (stache.width * s) / 2), Math.round(Y(head[3]) - (stache.height * s) / 2), stache.width * s, stache.height * s)
  }
  c.restore()
}
/** A sprite with its shadow on the ground. */
export function figure(name: string, x: number, y: number, s = 1, o: SpriteOptions = {}): void {
  if (!o.noShadow) oval(x, y - s, 17 * s * (1 - Math.min(0.6, (o.up ?? 0) / 200)), 3.2 * s, 'rgba(0,0,0,.27)')
  sprite(name, x, y - s * 2, s, o)
}
export const spriteHeight = (name: string): number => ready(name)?.height ?? 64
export const bob = (t: number, i = 0, height = 4, speed = 9): number => Math.abs(Math.sin(t * speed + i * 1.3)) * height

/** A place as endless backdrop: every second copy is mirrored, so the seams fit. */
export function place(name: string, ox = 0, oy = 0, z = 2, from = view.left, to = view.left + view.width): void {
  const g = ready(name)
  if (!g) return box(from, view.top, to - from, view.height, '#2a1f43')
  const w = g.width * z
  const h = g.height * z
  c.save()
  c.beginPath()
  c.rect(from, view.top, to - from, view.height)
  c.clip()
  if (oy > view.top) c.drawImage(g, 0, 0, g.width, 1, from, view.top, to - from, oy - view.top + 1)
  for (let k = Math.floor((from - ox) / w), x = Math.round(ox) + k * w; x < to; x += w, k++) {
    if (k & 1) {
      c.save()
      c.translate(x + w, oy)
      c.scale(-1, 1)
      c.drawImage(g, 0, 0, w, h)
      c.restore()
    } else c.drawImage(g, x, oy, w, h)
  }
  c.restore()
}

export function burst(x: number, y: number, t: number, n: number, colors: string[], speed = 170, gravity = 320, size = 6, life = 1.2): void {
  if (t < 0 || t > life) return
  for (let i = 0; i < n; i++) {
    const a = noise(i, 7) * TAU
    const v = speed * (0.3 + noise(i, 8))
    const q = size * (1 - t / life) * (0.5 + noise(i, 9))
    box(x + Math.cos(a) * v * t, y + Math.sin(a) * v * t + (gravity * t * t) / 2, q, q, colors[i % colors.length])
  }
}
export function speedLines(t: number, alpha = 0.4, n = 26): void {
  for (let i = 0; i < n; i++) {
    const w = 40 + noise(i) * 130
    const x = view.left + view.width - ((t * (900 + noise(i, 1) * 900) + noise(i, 2) * 900) % (view.width + 260))
    box(x, view.top + noise(i, 3) * view.height, w, 1 + Number(i % 3 === 0), `rgba(255,255,255,${alpha * (0.3 + noise(i, 4) * 0.7)})`)
  }
}
export function stars(oy: number, n = 60): void {
  for (let i = 0; i < n; i++) {
    const s = 1 + Number(i % 6 === 0)
    box(view.left + noise(i, 21) * view.width, noise(i, 22) * 150 + oy, s, s, `rgba(255,250,230,${0.35 + noise(i, 23) * 0.6})`)
  }
}
export function orb(x: number, y: number, r: number, color: string, shine = '#fff'): void {
  oval(x, y, r * 1.5, r * 1.5, color + '40')
  oval(x, y, r, r, color)
  oval(x - r * 0.3, y - r * 0.35, r * 0.35, r * 0.3, shine)
}
export function text(s: string, x: number, y: number, size: number, color = '#fff'): void {
  c.font = `bold ${size}px "Trebuchet MS", sans-serif`
  c.textAlign = 'center'
  c.lineJoin = 'round'
  c.strokeStyle = '#120d1a'
  c.lineWidth = Math.max(3, size / 6)
  c.strokeText(s, x, y)
  c.fillStyle = color
  c.fillText(s, x, y)
}

// --- The Meteor: a rock with a mood -----------------------------------------

const HOLES = [[-0.45, -0.5, 0.2], [0.4, -0.55, 0.15], [0.62, 0.05, 0.2], [-0.72, 0.12, 0.14], [0.08, 0.68, 0.17], [-0.36, 0.6, 0.11], [0.1, -0.8, 0.1], [0.48, 0.52, 0.12]]
const HOT = ['#ffdf8c', '#f59a42', '#d98a57', '#b9683f', '#96492f', '#743429', '#552526']
const STONE = ['#c9ccd6', '#a9adba', '#a3a7b5', '#868b9c', '#6b7083', '#53576a', '#3d4053']
const rocks = new Map<string, HTMLCanvasElement>()

/** Paints a rock once per size and keeps it. */
export function rock(radius: number, colors = HOT): HTMLCanvasElement {
  const r = Math.max(3, radius > 60 ? Math.round(radius / 3) * 3 : Math.round(radius))
  const key = `${r}/${colors[0]}`
  const known = rocks.get(key)
  if (known) return known
  const k = r < 26 ? 1 : r < 70 ? 2 : 3
  const g = document.createElement('canvas')
  g.width = g.height = r * 2 + k
  const x = g.getContext('2d')!
  for (let j = 0; j < r * 2; j += k) {
    for (let i = 0; i < r * 2; i += k) {
      const a = (i + k / 2 - r) / r
      const b = (j + k / 2 - r) / r
      const d = Math.hypot(a, b) + (noise(Math.round(Math.atan2(b, a) * 9)) - 0.5) * 0.05
      if (d > 0.985) continue
      let l = 0.62 - a * 0.36 + b * 0.32 - d * d * 0.22 + (noise(i, j) - 0.5) * 0.09
      for (const [p, q, z] of HOLES) {
        const e = Math.hypot(a - p, b - q) / z
        if (e < 1) l -= 0.24
        else if (e < 1.2 && b > q) l += 0.12
      }
      const rim = d > 0.86 && b - a > 0.35
      x.fillStyle = rim ? (d > 0.93 ? colors[0] : colors[1]) : l > 0.78 ? colors[2] : l > 0.58 ? colors[3] : l > 0.38 ? colors[4] : l > 0.2 ? colors[5] : colors[6]
      x.fillRect(i, j, k, k)
    }
  }
  rocks.set(key, g)
  return g
}
export function boulder(x: number, y: number, r: number): void {
  const g = rock(r, STONE)
  c.drawImage(g, Math.round(x - g.width / 2), Math.round(y - g.height))
}

export type Mood = 'grim' | 'ouch' | 'wait' | 'bored'

export function meteor(x: number, y: number, r: number, t: number, mood: Mood = 'grim', fire = 1): void {
  if (r > 7) for (let i = 4; i > 0; i--) oval(x, y, r * (1 + i * 0.22), r * (1 + i * 0.22), 'rgba(255,120,50,.07)')
  const n = fire ? (r < 12 ? 16 : Math.round(60 + r * 0.5)) : 0
  for (let i = 0; i < n; i++) {
    const p = (t * (0.9 + noise(i, 5) * 0.7) + noise(i)) % 1
    const a = -0.86 + (noise(i, 1) - 0.5) * 1.7
    const d = r * (0.62 + p * 1.7 * fire)
    const q = Math.max(1.5, r * 0.25 * (1 - p) * (0.5 + noise(i, 3)))
    c.globalAlpha = 1 - p * 0.55
    box(x + Math.cos(a) * d - q / 2, y + Math.sin(a) * d - q / 2, q, q, p < 0.22 ? '#fff2c0' : p < 0.45 ? '#ffc954' : p < 0.72 ? '#f07d35' : '#b33a2c')
  }
  c.globalAlpha = 1
  const g = rock(r)
  c.drawImage(g, Math.round(x - g.width / 2), Math.round(y - g.height / 2))
  if (r < 18) return
  const u = r / 32
  const dark = '#23121a'
  const rect = (a: number, b: number, w: number, h: number) => box(x + a * u, y + b * u, w * u, h * u, dark)
  const brow = (a: number, b: number, w: number, h: number, turn: number) => {
    c.save()
    c.translate(x + a * u, y + b * u)
    c.rotate(turn)
    box((-w * u) / 2, (-h * u) / 2, w * u, h * u, dark)
    c.restore()
  }
  if (mood === 'ouch') {
    for (const s of [-1, 1]) {
      brow(9 * s, -2, 6, 1.7, -0.5 * s)
      brow(9 * s, 0.6, 6, 1.7, 0.5 * s)
    }
    rect(-3, 8, 6, 6)
  } else if (mood === 'wait') {
    rect(-12, 0, 6, 1.6)
    rect(5, 0, 6, 1.6)
    rect(-3, 9, 7, 1.6)
  } else if (mood === 'bored') {
    for (const s of [-1, 1]) {
      rect(s < 0 ? -11 : 6, -1, 5, 3.4)
      brow(8.5 * s, -3.6, 9, 2, 0)
    }
    rect(-5, 9, 10, 1.6)
  } else {
    for (const s of [-1, 1]) {
      rect(s < 0 ? -11 : 6, -3, 5, 7)
      brow(9 * s, -7.5, 10, 2.4, -0.38 * s)
    }
    rect(-5, 10, 10, 2)
  }
}
