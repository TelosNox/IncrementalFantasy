// The painted scenes: one per station and the few big moments of the story. Taken over from the pitch, `t` is in seconds.
import type { StationId } from './content'
import {
  GROUND, TAU, bob, boulder, box, burst, c, clamp, easeIn, easeOut, figure, meteor, mix, noise, orb, oval, part, place, pop, shake, smooth, speedLines, sprite, spriteHeight, stars, text, veil, view,
} from './draw'

export type Scene = (t: number) => void

// --- Stations, about four seconds each --------------------------------------

/** Three doors, three heroes, one alarm. */
const raid: Scene = (t) => {
  veil('#0e141b')
  const run = part(t, 1, 3)
  const swap = smooth(part(t, 0.35, 0.8))
  const who = ['barrel', 'tofa', 'claude']
  const foes = ['guard', 'safeguard', 'shortfuse']
  const running = run > 0 && run < 1
  for (let i = 0; i < 3; i++) {
    const y = 12 + i * 82
    box(0, y, 448, 76, i % 2 ? '#1c2732' : '#212e3b')
    for (let k = 0; k < 9; k++) box(k * 52 + 8, y + 8, 40, 2, '#2d3d4d')
    box(0, y + 68, 448, 8, '#33475a')
    box(0, y + 68, 448, 2, '#4c6780')
    const alarm = Math.floor(t * 5 + i) % 2 === 1 && running
    box(118, y + 4, 10, 5, alarm ? '#ff5a45' : '#5c2c2c')
    if (alarm) oval(123, y + 10, 30, 10, 'rgba(255,80,60,.13)')
    const door = 66 * (1 - part(t, 0.8, 1))
    box(84, y + 2, 10, door, '#4b6076')
    box(84, y + 2, 3, door, '#7690aa')
  }
  for (let i = 0; i < 3; i++) {
    const y = 12 + i * 82 + 72
    const x = 44 + easeOut(run) * 268
    const heroY = i === 0 ? mix(y + 82, y, swap) : i === 1 ? mix(y - 82, y, swap) : y
    for (let k = 0; k < 2; k++) {
      const fx = 176 + k * 78
      const d = x - fx + 34
      if (d < 0) sprite(foes[i], fx, y, 1, { up: bob(t, k + i, 2, 5) })
      else {
        const q = d / 90
        if (q < 1.6) sprite(foes[i], fx + d * 0.9, y - Math.sin(clamp(q / 1.6) * Math.PI) * 26, 1, { turn: q * 5, mid: true, alpha: 1.5 - q })
        burst(fx, y - 30, q * 0.6, 9, ['#fff', '#ffd977'], 120, 100, 6, 0.6)
      }
    }
    figure(who[i], x, heroY, 1, { up: running ? bob(t, i, 6, 20) : bob(t, i, 2, 6), turn: running ? 0.12 : 0 })
  }
  box(372, 12, 76, 240, '#142a24')
  const glow = 0.75 + Math.sin(t * 6) * 0.1
  for (let k = 3; k; k--) box(384 + (3 - k) * 7, 12, 52 - (3 - k) * 14, 240, `rgba(110,240,160,${0.13 * k * glow})`)
  for (let i = 0; i < 12; i++) box(388 + noise(i) * 42, 252 - ((t * 60 + noise(i, 1) * 240) % 240), 4, 4, '#c9ffdf')
  const loot = part(t, 3, 3.3)
  if (loot > 0) {
    veil('#0e141b', loot * 0.45)
    orb(224, 128, 34 * pop(loot), '#58d98c', '#eafff2')
    burst(224, 128, t - 3, 26, ['#eafff2', '#58d98c', '#ffd977'], 260, 120, 8, 1)
  }
}

/** A bigger sword, and a bigger one. */
const forge: Scene = (t) => {
  const hits = [0.55, 1.15, 1.75, 2.35, 2.95]
  const sizes = [1, 1.7, 2.6, 3.8, 5.4, 8]
  const k = hits.filter((h) => t >= h).length
  const since = k ? t - hits[k - 1] : 9
  const z = k ? mix(sizes[k - 1], sizes[k], pop(since / 0.2)) : 1
  c.save()
  shake(k && since < 0.2 ? 2 + k : 0, t)
  place('forge')
  const next = hits[k] ?? 9
  const swing = since < 0.12 ? 1 : part(t, next - 0.28, next)
  sprite('sword', 250, 212, z)
  const height = spriteHeight('sword') * z
  const orbs: [string, number][] = [['#58d98c', 1], ['#ff6a5a', 2], ['#ffd34f', 3], ['#62b6ff', 4]]
  for (const [color, n] of orbs) if (k > n) orb(250 + z * 0.4, 212 - height * (0.24 + n * 0.115), Math.min(17, 1.9 * z) * pop((t - hits[n]) / 0.25), color)
  box(196, 210, 108, 12, '#7d8798')
  box(196, 210, 108, 3, '#aeb8c8')
  box(218, 222, 64, 12, '#566072')
  box(206, 234, 88, 10, '#424b5b')
  figure('bare', 116, GROUND + 8, 2, { up: bob(t, 0, 3, 5) })
  c.save()
  c.translate(158, 190)
  c.rotate(-1.5 + swing * 1.7)
  box(-3, -62, 7, 66, '#8a5a34')
  box(-19, -78, 38, 22, '#6b7688')
  box(-19, -78, 38, 5, '#a9b4c6')
  c.restore()
  if (k) burst(240, 206, since, 16 + k * 6, ['#fff2c0', '#ffc954', '#f07d35'], 190 + k * 34, 420, 6, 0.6)
  c.restore()
}

/** The fort shoots old swords at the Meteor. */
const fort: Scene = (t) => {
  const sky = ['#2a2148', '#372750', '#4a2f58', '#63395d', '#7f465c', '#9f5755', '#c0704f']
  sky.forEach((f, i) => box(view.left, i * 32, view.width, 33, f))
  stars(0, 26)
  box(view.left, 214, view.width, 42, '#2f3a32')
  box(view.left, 214, view.width, 3, '#4a5a45')
  let push = part(t, 0, 4) * 14
  let hurt = false
  const shots = Array.from({ length: 11 }, (_, i) => ({ i, from: 0.15 + i * 0.32, to: 0.57 + i * 0.32 }))
  for (const s of shots) if (t > s.to) {
    push += Math.exp(-(t - s.to) * 7) * 13
    if (t - s.to < 0.22) hurt = true
  }
  meteor(336 + push, 92 - push * 0.8, 62, t, hurt ? 'ouch' : 'grim')
  sprite('condo', 108, 256, 2)
  figure('cider', 72, 112, 1, { up: bob(t, 0, 7, 10), noShadow: true })
  for (const s of shots) {
    if (t > s.from && t < s.to) {
      const p = (t - s.from) / (s.to - s.from)
      sprite('sword', mix(122, 288 + push, p), mix(66, 104 - push, p) - Math.sin(p * Math.PI) * 46, 1, { mid: true, turn: 1.1 + p * 9 })
    }
    burst(290 + push, 104, t - s.to, 10, ['#fff', '#ffe08a'], 170, 200, 7, 0.5)
  }
}

/** Two birds, one egg. */
export const hatch = (a: string, b: string, child: string): Scene => (t) => {
  place('ranch')
  const k = smooth(part(t, 0, 0.5))
  figure(a, mix(60, 150, k), GROUND, 2, { up: bob(t, 0, 6, 9) })
  figure(b, mix(400, 312, k), GROUND, 2, { flip: true, up: bob(t, 1, 6, 9) })
  const love = part(t, 0.45, 0.75)
  if (love > 0 && t < 1.3) {
    const y = 92 - love * 16
    const z = 5 * pop(love)
    for (const [x0, y0, w, h] of [[-2, -2, 2, 2], [1, -2, 2, 2], [-3, -1, 7, 2], [-2, 1, 5, 1], [-1, 2, 3, 1], [0, 3, 1, 1]]) box(230 + x0 * z, y + y0 * z, w * z, h * z, '#ff6f8f')
  }
  const egg = part(t, 1.05, 1.35)
  if (egg > 0 && t < 1.95) sprite('egg', 231, mix(60, GROUND + 4, easeIn(egg)), 2.4, { turn: t > 1.45 ? Math.sin(t * 40) * 0.14 : 0 })
  if (t < 1.95) return
  const q = t - 1.95
  figure(child, 231, GROUND + 4, 2, { up: Math.sin(clamp(q / 0.4) * Math.PI) * 44 + (q > 0.5 ? bob(t, 0, 6, 9) : 0), sx: 0.6 + 0.4 * pop(q / 0.2), sy: 0.6 + 0.4 * pop(q / 0.2) })
  burst(231, 200, q, 22, ['#f6ead9', '#fff', '#e7c14b'], 220, 380, 8, 0.8)
}

/** Errands go, parcels come. */
const bar: Scene = (t) => {
  place('bar')
  const who = ['wifi', 'herring', 'cider', 'vincent', 'barrel']
  for (let i = 0; i < 6; i++) if (t > 0.2 + i * 0.42) box(80 + (i % 3) * 30, 62 + Math.floor(i / 3) * 30, 23, 28, '#b08d5e')
  sprite('tofa', 356, 212, 2, { up: bob(t, 0, 5, 8) })
  box(196, 200, 226, 44, '#5d3b29')
  box(190, 194, 238, 9, '#8a5f44')
  box(196, 240, 226, 4, '#3f281c')
  const n = Math.floor(clamp(t - 0.9, 0, 9) / 0.42)
  for (let i = 0; i < Math.min(n, 7); i++) sprite('parcel', 212 + (i % 4) * 27 + (i > 3 ? 13 : 0), 197 - (i > 3 ? 21 : 0), 1.2)
  who.forEach((w, i) => {
    const p = (t - 0.1 - i * 0.42) / 1.15
    if (p <= 0 || p >= 1) return
    const x = mix(60, 508, p)
    sprite('parcel', x, GROUND - 58 - bob(t, i, 6, 18), 1.2)
    figure(w, x, GROUND + 10, 1, { up: bob(t, i, 7, 18), turn: 0.1 })
  })
}

/** The best disguise is a cap. */
const theater: Scene = (t) => {
  place('theater')
  const open = smooth(part(t, 0.15, 0.8))
  oval(224, 226, 150, 22, 'rgba(255,240,200,.2)')
  const x = mix(-60, 224, smooth(part(t, 0.7, 1.7))) + easeIn(part(t, 3.1, 4)) * 330
  const salute = t > 1.8 && t < 3.4
  for (const [gx, flip] of [[92, false], [356, true]] as const) {
    figure('guard', gx, GROUND - 6, 2, { flip, up: salute ? Math.abs(Math.sin(t * 11)) * 12 : 0, turn: salute ? (flip ? -0.1 : 0.1) : 0 })
    if (salute) text('SIR!', gx, 88 - Math.abs(Math.sin(t * 11)) * 6, 24, '#ffe9a8')
  }
  figure('barrel', x, GROUND + 8, 2, { hat: true, up: bob(t, 0, 7, t < 1.7 || t > 3.1 ? 14 : 5) })
  for (let k = 0; k < 7; k++) {
    box(-open * 176 + k * 34, 0, 34, 236, k % 2 ? '#a8283a' : '#8c1f30')
    box(448 - (k + 1) * 34 + open * 176, 0, 34, 236, k % 2 ? '#8c1f30' : '#a8283a')
  }
  for (let k = 0; k < 15; k++) {
    box(k * 32, 0, 32, 20, k % 2 ? '#c23a4a' : '#a8283a')
    oval(k * 32 + 16, 20, 16, 9, k % 2 ? '#c23a4a' : '#a8283a')
  }
  for (let k = 0; k < 10; k++) oval(22 + k * 46, 262 - bob(t, k, 5, 7), 17, 17, '#170d1e')
}

/** Claude the knight against somebody in a costume. The one who has the word steps forward, and whoever loses it wobbles. */
export const duelScene = (foe: string, king: boolean, word: 'you' | 'foe', won: boolean | null): Scene => (t) => {
  place('theater')
  oval(224, 232, 170, 20, 'rgba(255,240,200,.2)')
  const step = (who: 'you' | 'foe') => (word === who ? 16 + bob(t, 0, 5, 8) : 0)
  const wobble = (lost: boolean) => (lost ? Math.sin(t * 16) * 0.14 : 0)
  const me = 92 + step('you')
  const he = 356 - step('foe')
  const flap = Math.sin(t * 5) * 6
  /** Small enough to leave room for what they say. */
  const small = (x: number) => {
    c.save()
    c.translate(x * 0.2, (GROUND + 6) * 0.2)
    c.scale(0.8, 0.8)
  }
  small(he)
  if (king) {
    // Wings and a tail out of cardboard.
    for (const [dir, far] of [[-1, 58], [1, 62]] as const) {
      c.fillStyle = '#4f9d57'
      c.beginPath()
      c.moveTo(he, GROUND - 62)
      c.lineTo(he + dir * far, GROUND - 104 - flap)
      c.lineTo(he + dir * (far - 8), GROUND - 52)
      c.lineTo(he + dir * (far - 24), GROUND - 60)
      c.lineTo(he + dir * (far - 32), GROUND - 34)
      c.closePath()
      c.fill()
    }
  } else {
    c.fillStyle = '#8c1f30'
    c.beginPath()
    c.moveTo(he - 14, GROUND - 58)
    c.lineTo(he + 16, GROUND - 58)
    c.lineTo(he + 42 + flap, GROUND + 4)
    c.lineTo(he - 20, GROUND + 4)
    c.closePath()
    c.fill()
  }
  figure(foe, he, GROUND + 6, king ? 1.5 : 1.6, { flip: true, up: word === 'foe' ? bob(t, 1, 7, 9) : 0, turn: wobble(won === true) })
  if (king) {
    const top = GROUND - 78 - (word === 'foe' ? bob(t, 1, 7, 9) : 0)
    for (const dx of [-16, 0, 16]) {
      c.fillStyle = '#ffd15c'
      c.beginPath()
      c.moveTo(he + dx - 9, top + 8)
      c.lineTo(he + dx, top - 6)
      c.lineTo(he + dx + 9, top + 8)
      c.closePath()
      c.fill()
    }
    box(he - 25, top + 6, 50, 7, '#ffd15c')
  }
  c.restore()
  small(me)
  figure('claude', me, GROUND + 6, 1.7, { up: word === 'you' ? bob(t, 0, 7, 9) : 0, turn: wobble(won === false) })
  c.restore()
  for (let k = 0; k < 10; k++) oval(22 + k * 46, 262 - bob(t, k, won === null ? 1 : 7, 8), 17, 17, '#170d1e')
}

export const STATION_SCENES: Record<StationId, Scene> = { raid, forge, fort, ranch: hatch('choco_milk', 'choco_dark', 'choco_mint'), bar, stage: theater }

// --- Story ------------------------------------------------------------------

/** Off the train, always off the train. */
export const jump: Scene = (t) => {
  c.save()
  shake(t > 1.5 && t < 1.75 ? 4 : t > 2.25 && t < 2.5 ? 6 : 0, t)
  place('reactor_row')
  stars(0, 24)
  meteor(420, 44, 8, t)
  const x = mix(-190, 760, part(t, 0, 1.9))
  sprite('train', x, 214, 2)
  if (x < 680) for (let i = 0; i < 9; i++) box(x - 170 - i * 34 - noise(i) * 30, 142 + noise(i, 2) * 60, 40, 2, `rgba(255,255,255,${0.35 - i * 0.03})`)
  if (t > 0.8) {
    const p = part(t, 0.8, 1.5)
    if (p < 1) sprite('bare', mix(150, 214, p), mix(150, GROUND - 50, p) - Math.sin(p * Math.PI) * 58, 2, { turn: p * TAU, mid: true })
    else {
      const q = t - 1.5
      figure(t > 2.5 ? 'claude' : 'bare', 214, GROUND + 6, 2, { sy: q < 0.18 ? 0.7 + q * 1.7 : 1, sx: q < 0.18 ? 1.24 - q : 1, up: t > 2.7 ? bob(t, 0, 3, 5) : 0 })
      burst(214, GROUND, q, 20, ['#8a97a8', '#5b6675'], 150, 260, 9, 0.7)
    }
  }
  if (t > 1.95 && t < 2.5) {
    c.save()
    c.translate(300, mix(-160, 170, easeIn(part(t, 1.95, 2.25))))
    c.rotate(Math.PI + (t > 2.25 ? Math.sin(t * 60) * 0.05 : 0))
    sprite('sword', 0, 0, 2.4, { mid: true })
    c.restore()
    burst(300, GROUND, t - 2.25, 14, ['#fff', '#c3cad6'], 190, 420, 6, 0.5)
  }
  c.restore()
}

/** The first scene: a train, a jump, a speech. */
export const intro: Scene = (t) => {
  jump(Math.min(t, 60))
  if (t > 3) figure('barrel', mix(-90, 96, easeOut(part(t, 3, 3.5))), GROUND + 8, 2, { up: bob(t, 1, 5, 9) })
}

export function lifestream(t: number, alpha = 1): void {
  veil('#08261f')
  for (let i = 0; i < 90; i++) {
    const v = 50 + noise(i, 1) * 170
    const span = view.width + 330
    const x = view.left + ((noise(i, 2) * span + t * v) % span) - 170
    const y0 = noise(i, 3) * 290 - 15
    for (let k = 0; k < 14; k++) {
      const px = x - k * 9
      c.globalAlpha = alpha * (1 - k / 14) * (0.35 + noise(i, 4) * 0.65)
      box(px, y0 + Math.sin(px / 50 + i) * 13, 9, 1 + Number(i % 3 === 0) + Number(i % 7 === 0), k < 2 ? '#e4ffec' : i % 4 ? '#63dd97' : '#2f9c74')
    }
  }
  c.globalAlpha = 1
}

/** A class reunion in the Lifestream. Nobody wants to go, everybody goes. Whoever remembers jumps. */
export const reunion = (guests: string[], remembers: string | null): Scene => (t) => {
  lifestream(t, 0.8)
  box(76, 20, 296, 34, '#fff0d8')
  box(76, 50, 296, 5, '#d8bd8c')
  c.font = 'bold 24px "Trebuchet MS", sans-serif'
  c.textAlign = 'center'
  c.fillStyle = '#8c2f3e'
  c.fillText('CLASS REUNION', 224, 46)
  guests.forEach((n, i) => {
    const back = i >= 4
    const x = (back ? 84 : 58) + (i % 4) * (back ? 94 : 110)
    const y = back ? 122 : 196
    const awake = n === remembers
    const up = awake ? Math.abs(Math.sin(t * 8)) * 14 : bob(t, i, 2, 5)
    figure(n, x, y, 1, { up, noShadow: true })
    if (awake) text('!', x + 38, y - 28 - up, 38, '#ffe08a')
  })
}

/** Ghosttown Estates, the place everyone remembers. */
export function altar(t: number, ox = 0): void {
  place('ghosttown_estates', ox, -10)
  box(view.left, 184, view.width, 72, '#454374')
  for (let i = 0; i < 32; i++) box(view.left + noise(i) * view.width + Math.sin(t + i) * 7, 190 + noise(i, 1) * 62, 20 + noise(i, 2) * 40, 1, 'rgba(225,220,255,.22)')
  c.save()
  c.globalAlpha = 0.2
  c.fillStyle = '#fff'
  c.beginPath()
  c.moveTo(196, 0)
  c.lineTo(252, 0)
  c.lineTo(300, 220)
  c.lineTo(148, 220)
  c.fill()
  c.restore()
  oval(224, 234, 104, 17, '#7d79ab')
  oval(224, 229, 104, 16, '#c9c4ea')
  oval(224, 226, 90, 12, '#e6e2fb')
}
function feathers(t: number, n = 16): void {
  for (let i = 0; i < n; i++) {
    const p = (t * (0.13 + noise(i) * 0.1) + noise(i, 1)) % 1
    c.save()
    c.translate(view.left + noise(i, 2) * view.width + Math.sin(t * 2 + i) * 18, p * 300 - 20)
    c.rotate(Math.sin(t * 2.4 + i * 2))
    box(-7, -2, 15, 4, '#17151f')
    box(-3, -3, 8, 6, '#2b2838')
    c.restore()
  }
}
function blade(tip: number, x = 224): void {
  box(x - 5, tip - 420, 11, 400, '#eef1f6')
  box(x + 3, tip - 420, 3, 400, '#9aa3b4')
  c.fillStyle = '#eef1f6'
  c.beginPath()
  c.moveTo(x - 5, tip - 21)
  c.lineTo(x + 6, tip - 21)
  c.lineTo(x + 1, tip)
  c.fill()
}

/** You know what comes now. */
export const loss: Scene = (t) => {
  if (t < 5) {
    altar(t)
    figure('airis', 224, 226, 2, { up: bob(t, 0, 3, 1.6), noShadow: true })
    if (t > 2) {
      c.save()
      c.globalAlpha = part(t, 2, 3)
      feathers(t)
      c.restore()
    }
    if (t > 4) blade(mix(-20, 96, easeIn(part(t, 4, 5))))
    veil('#0c0914', 1 - smooth(part(t, 0, 1.2)))
    return
  }
  veil('#07050c')
  // A single petal.
  const u = t - 5.3
  if (u <= 0) return
  c.save()
  c.translate(224 + Math.sin(u * 2.2) * 34, mix(-10, 200, part(u, 0, 3.4)))
  c.rotate(Math.sin(u * 2.2) * 0.8)
  oval(0, 0, 7, 4, '#f4b6cf')
  oval(2, -1, 3, 2, '#ffdbe8')
  c.restore()
}
export const LOSS_SEC = 8.5

/** This time you are there first. */
export const rescue: Scene = (t) => {
  const h = t - 1.75
  c.save()
  shake(h > 0 && h < 0.45 ? 9 * (1 - h / 0.45) : 0, t)
  altar(t)
  meteor(430, 56, 42, t, h > 0 && h < 3 ? 'ouch' : 'bored')
  feathers(t, 12)
  figure('airis', 224, 226, 2, { noShadow: true, up: h > 0.9 ? bob(t, 0, 9, 7) : 0 })
  if (h < 0.9) blade(h < 0 ? mix(-30, 88, easeIn(part(t, 0, 1.75))) : 88 - h * 420, 228 + Math.max(0, h) * 60)
  if (h > 0.1) {
    const f = part(h, 0.1, 0.95)
    sprite('severance', mix(250, 372, f), f < 1 ? mix(-70, 176, easeIn(f)) : 196, 1, { mid: true, turn: f < 1 ? 1 + f * 7.4 : 1.95 })
    if (f >= 1) burst(372, 226, h - 0.95, 26, ['#17151f', '#3c3c4a', '#c9c4ea'], 210, 260, 9, 1.1)
  }
  const p = h < 0 ? easeOut(part(t, 1.1, 1.75)) : 1
  const d = smooth(part(h, 0.5, 0.95))
  const x = mix(-190, 92, p)
  const up = mix(mix(10, 74, p), 0, d)
  c.save()
  c.translate(x + mix(30, -34, d), mix(176 - up, 214, d))
  c.rotate(mix(mix(0.5, 1.46, p), -0.42, d))
  sprite('sword', 0, 0, 4.2)
  c.restore()
  figure('bare', x, GROUND + 12, 2, { up: up + (d === 1 ? bob(t, 1, 5, 6) : 0), turn: 0.12 * (1 - d) })
  if (h > 0) {
    burst(232, 92, h, 60, ['#fff', '#ffe08a', '#9ff5ff'], 420, 260, 9, 1.3)
    veil('#fff', 0.85 * (1 - part(h, 0, 0.16)))
  }
  c.restore()
}

// --- On the road ------------------------------------------------------------

/** Rocks in the way. */
export function rocks(x: number, y: number): void {
  boulder(x - 34, y + 2, 17)
  boulder(x + 32, y + 3, 21)
  boulder(x, y + 4, 30)
}
export { speedLines }
