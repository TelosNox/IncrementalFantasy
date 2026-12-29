// Paints the group on the road: places, whatever is in the way, the Meteor above.
import { FINAL, PLACES, item, type Kind } from './content'
import { PER_PLACE, REST_SPEED, STEPS, haste, isNew, plunge, roadOf, type Game } from './engine'
import {
  GROUND, bob, box, burst, c, clamp, easeIn, figure, meteor, mix, noise, part, place, shake, smooth, speedLines, sprite, spriteHeight, veil, view,
} from './draw'
import { rocks } from './scenes'

/** Pixels per step: three steps are two pictures of a place. */
const STEP = 896 / PER_PLACE
const STANDS = 0.76
const FOES = ['pilferret', 'caffiend', 'shortfuse', 'bandbox', 'mitoslime', 'jellyphase', 'kindlebale', 'boolinen', 'funkus', 'blando']
const TALKERS = ['blando', 'funkus', 'kindlebale', 'jellyphase', 'boolinen', 'bandbox']

const picture = (p: number): string => (p >= PLACES.length ? FINAL.id : PLACES[p].id)

/** Share of the fall that goes into a last try: the group works on what is too much for them, and the time runs out. */
const lastTry = (g: Game): number => clamp(1 - plunge(g) / g.run.total)

/** Hours left, moving smoothly while the group is busy. */
export function hoursNow(g: Game): number {
  const r = g.run
  const p = r.total ? 1 - r.left / r.total : 1
  if (r.phase === 'fall') return r.stop ? r.h * (1 - part(p, 0, Math.max(0.01, lastTry(g)))) : r.h * (1 - p)
  return r.phase === 'walk' ? Math.max(0, r.h - r.cost * p) : r.h
}

function bubble(x: number, y: number, t: number): void {
  const n = Math.floor(t * 2.5) % 4
  box(x - 24, y - 14, 48, 22, '#fff')
  box(x - 26, y - 11, 52, 16, '#fff')
  box(x - 6, y + 8, 8, 5, '#fff')
  for (let i = 0; i < 3; i++) box(x - 14 + i * 12, y - 5, 5, 5, i < n ? '#3a2d55' : '#cfc6df')
}

/** `busy` from 0 to 1 while the group works on it, `gone` from 0 to 1 while it flies off. */
function obstacle(kind: Kind, at: number, x: number, t: number, busy: number, gone: number): void {
  if (gone >= 1) return
  const fly = gone > 0 ? { turn: gone * 5, mid: true, alpha: 1 - gone } : {}
  const lift = Math.sin(gone * Math.PI) * 50 + (gone > 0 ? 28 : 0)
  const wobble = busy > 0 ? Math.sin(t * 34) * 2 : 0
  if (kind === 'guards') {
    for (const i of backFirst(3)) figure('guard', x - 34 + i * 34 + gone * 120 + wobble, GROUND - (i % 2) * 7 - lift, 1.15, { up: gone ? 0 : bob(t, i, 3, 5), flip: true, noShadow: gone > 0, ...fly })
  } else if (kind === 'fights') {
    for (const i of backFirst(2)) figure(FOES[(at + i * 3) % FOES.length], x - 18 + i * 44 + gone * 130 + wobble * 2, GROUND - i * 6 - lift, 1.3, { up: gone ? 0 : bob(t, i, 5, 6), flip: true, noShadow: gone > 0, ...fly })
  } else if (kind === 'terrain') rocks(x, GROUND)
  else if (kind === 'errands') {
    const n = Math.round(7 * (1 - Math.max(busy, gone)))
    for (let i = 0; i < n; i++) sprite('parcel', x - 40 + (i % 4) * 26 + (i > 3 ? 13 : 0), GROUND - 2 - (i > 3 ? 21 : 0), 1.2)
  } else {
    figure(TALKERS[at % TALKERS.length], x + gone * 90, GROUND, 1.5, { up: bob(t, 0, 3, 7), flip: true, alpha: 1 - gone })
    if (!gone) bubble(x - 12, GROUND - 98, t)
  }
}

function boss(at: number, x: number, t: number, busy: number, gone: number): void {
  const name = PLACES[at].boss.art
  const s = spriteHeight(name) > 70 ? 1.7 : 2.5
  if (gone >= 1) return
  figure(name, x + 14 + gone * 60 + (busy > 0 ? Math.sin(t * 40) * 3 : 0), GROUND + 4, s, { up: gone ? gone * 40 : bob(t, 0, 3, 3), flip: name !== 'vaultron' && name !== 'fort_knoxious', alpha: 1 - gone, turn: gone * 0.8 })
}

/** Seconds the group takes to storm up to an obstacle, and off to the next one. The same in every tempo, however long the work in between takes. */
const CHARGE = 0.9
const LEAVE = 0.6

/** Every second one in a row stands further back, so they are painted first and cover nobody in front. */
const backFirst = (n: number): number[] => Array.from({ length: n }, (_, i) => i).sort((a, b) => (b % 2) - (a % 2))

/** Work that takes at least so many seconds gets a bar. Anything shorter would only flicker. */
const BAR_FROM = 1.5
/** Where the bar hangs, above whatever is in the way. */
const BAR_AT: Record<Kind, number> = { guards: 92, fights: 100, terrain: 138, errands: 78, talk: 132 }

/** How far the group is with what is in the way. Red if the time will not be enough: then it stops where the Meteor falls. */
function workBar(x: number, y: number, done: number, enough: boolean): void {
  const w = 104
  box(x - w / 2 - 3, y - 3, w + 6, 14, '#f4f4ff')
  box(x - w / 2 - 1, y - 1, w + 2, 10, '#120d1a')
  c.fillStyle = enough ? '#6fe09c' : '#ff6f55'
  c.fillRect(x - w / 2, y, w * clamp(done), 8)
}

/** Where on the way of a step the group is, from 0 to 1. The work lasts from `a` to `b`. */
function walked(p: number, quick: boolean, a: number, b: number): number {
  if (quick) return p
  return p < a ? 0.5 * smooth(p / a) : p < b ? 0.5 : 0.5 + 0.5 * smooth((p - b) / (1 - b))
}

/** `awake` counts the seconds since the scene after the first white light. */
export function paintRoad(t: number, g: Game, ways: number[], awake: number): void {
  const r = g.run
  const world = roadOf(g)
  const p = r.total ? clamp(1 - r.left / r.total) : 0
  // Seconds on the player's clock: saved up time runs faster.
  const sec = r.total / (g.rest > 0 ? REST_SPEED : 1)
  const quick = r.phase === 'walk' && sec < 0.6
  const a = Math.min(0.34, CHARGE / Math.max(sec, 0.1))
  const b = Math.max(0.84, 1 - LEAVE / Math.max(sec, 0.1))
  const step = world[r.i]
  const kind = step ? step.ways[r.phase === 'walk' ? r.way : ways[r.i] ?? 0].kind : null
  const falling = r.phase === 'fall' ? part(p, lastTry(g), 1) : 0
  const trying = r.phase === 'fall' && r.stop ? part(p, 0, Math.max(0.01, lastTry(g))) : 0
  const along = r.phase === 'walk' ? walked(p, quick, a, b) : r.phase === 'fall' && r.stop ? 0.5 * smooth(clamp((r.total - r.left) * 2)) : 0
  const at = r.i + along
  const cam = at * STEP - 120
  const used = 1 - hoursNow(g) / r.budget

  c.save()
  shake(falling * 7 + (r.phase === 'walk' && !quick && p > a && p < b && step?.type === 'boss' ? 1.5 : 0), t)

  // The places side by side, the seam between two of them blurred.
  const first = Math.max(0, Math.floor((cam + view.left) / 896))
  for (let k = first; k <= Math.min(PLACES.length, first + 1); k++) {
    const x0 = k * 896 - cam
    place(picture(k), x0, 0, 2, k === first ? view.left : Math.max(view.left, x0), view.left + view.width)
    if (k > first) for (let s = 0; s < 8; s++) {
      c.save()
      c.globalAlpha = (s + 1) / 9
      place(picture(k), x0, 0, 2, x0 - 56 + s * 7, x0 - 49 + s * 7)
      c.restore()
    }
  }
  if (at < 0.6) sprite('train', -40 - at * STEP - (r.phase === 'train' ? 0 : 40), 206, 1.4)

  veil('#c8341c', used ** 2 * 0.24 + falling * 0.34)
  const size = mix(9, 44, used ** 1.4)
  const waits = r.phase === 'choose' || !!g.scene
  meteor(mix(438, 380, used) - easeIn(falling) * 110, mix(40, 66, used) + easeIn(falling) * 60, size + easeIn(falling) * 170, t, waits ? 'wait' : g.runs % 7 === 6 ? 'bored' : 'grim', waits ? 0.35 : 1)

  // What is in the way, now and next.
  for (let j = Math.max(0, r.i - 1); j <= Math.min(STEPS - 1, r.i + 2); j++) {
    const x = (j + STANDS) * STEP - cam
    if (x < view.left - 90 || x > view.left + view.width + 90) continue
    const s = world[j]
    const here = j === r.i && r.phase === 'walk'
    const busy = here && !quick ? part(p, a, b) : j === r.i && trying && r.stop ? (trying * r.stop.left) / r.stop.need : 0
    const gone = j < r.i ? 1 : here ? (quick ? part(p, 0.55, 1) : part(p, b, 1)) : 0
    if (s.type === 'boss') boss(s.place, x, t, busy, gone)
    else if (s.type === 'fork' && isNew(g, j) && !here) signpost(x - 40, s.ways.length, t)
    else if (s.ways[here ? r.way : ways[j] ?? 0].m) obstacle(s.ways[here ? r.way : ways[j] ?? 0].kind, s.place, x, t, busy, s.ways[here ? r.way : ways[j] ?? 0].kind === 'terrain' && j >= r.i ? 0 : gone)
  }
  if (at > STEPS - 1.2) {
    const x = (STEPS + 0.72) * STEP - cam
    figure('airis', x, GROUND - 6, 1.6, { up: bob(t, 0, 3, 2) })
  }

  // The group.
  const climbing = kind === 'terrain' && r.phase === 'walk' ? Math.sin(part(p, quick ? 0.2 : a, quick ? 1 : (b + 1) / 2) * Math.PI) * 74 : 0
  const working = (r.phase === 'walk' && !quick && p > a && p < b) || (trying > 0 && trying < 1)
  // How hard they lean into it: all the way on known ground, else while storming up and off.
  const storm = quick ? 1 : r.phase === 'walk' ? Math.sin(Math.PI * (p < a ? p / a : p > b ? (p - b) / (1 - b) : 0)) : r.phase === 'fall' && r.stop ? Math.sin(Math.PI * clamp((r.total - r.left) * 2)) : 0
  for (const i of backFirst(r.team.length)) {
    const h = r.team[i]
    // At the end she has gone ahead.
    if (h === 'airis' && at > STEPS - 0.6) continue
    const back = r.team.length - 1 - i
    const lunge = working && (step?.type === 'boss' || kind === 'fights' || kind === 'guards') ? Math.max(0, Math.sin(t * 9 - i * 2.1)) * 30 : 0
    const x = 128 - back * 44 + lunge + (climbing ? part(p, a, b) * 60 : 0)
    const speed = quick || storm > 0.1 ? 24 : r.phase === 'walk' ? 14 : 4
    figure(h, x, GROUND - (i % 2) * 6, 1.25, { up: bob(t, i, r.phase === 'walk' ? 8 : 3, speed) + climbing * (0.7 + 0.3 * noise(i)), turn: storm * 0.18 })
    if (kind === 'errands' && r.phase === 'walk' && p > 0.4) sprite('parcel', x, GROUND - 78 - bob(t, i, 8, speed), 0.9)
  }
  // At the end of a detour lies something, and the group picks it up.
  const find = step?.ways[r.phase === 'walk' ? r.way : ways[r.i]]?.find
  if (find && !r.items.includes(find)) {
    const up = r.phase === 'walk' ? part(p, 0.7, 1) : 0
    const x = (r.i + STANDS) * STEP - cam + 74
    sprite(item(find).art, mix(x, 128, up), GROUND - 18 - bob(t, 1, 5, 4) - Math.sin(up * Math.PI) * 70, 1.6, { mid: true })
  }
  if (working && kind !== 'talk' && kind !== 'terrain') {
    const x = (r.i + STANDS) * STEP - cam
    burst(x - 24, GROUND - 40, (t * 1.6) % 0.6, 7, ['#fff', '#ffd977'], 110, 200, 5, 0.6)
  }
  if (storm > 0.1) speedLines(t, storm * 0.4, 20)
  c.restore()

  // Outside the shaking, so it can be read.
  const speed = g.rest > 0 ? REST_SPEED : 1
  const walking = r.phase === 'walk'
  const lasts = walking ? (b - a) * sec : r.stop ? (r.total - plunge(g)) / speed : 0
  const done = walking ? part(p, a, b) : r.stop ? (trying * r.stop.left) / r.stop.need : 0
  if (step && kind && lasts >= BAR_FROM && (walking ? done > 0 && done < 1 : r.phase === 'fall' && !falling)) {
    const name = PLACES[step.place].boss.art
    const high = step.type === 'boss' ? spriteHeight(name) * (spriteHeight(name) > 70 ? 1.7 : 2.5) + 16 : BAR_AT[kind]
    workBar((r.i + STANDS) * STEP - cam + (step.type === 'boss' ? 14 : 0), Math.max(52, GROUND - high), done, walking)
  }

  // White light, softer the more often the same journey repeats.
  const white = 0.1 + 0.9 * haste(g)
  if (r.phase === 'fall') veil('#fff', part(falling, 0.72, 1) * white)
  if (r.phase === 'train' && g.runs > 0) veil('#fff', g.scene ? 1 - part(awake, 0.3, 1.6) : (1 - p) * white)
}

function signpost(x: number, ways: number, t: number): void {
  box(x - 3, GROUND - 74, 6, 74, '#6e4523')
  for (let i = 0; i < ways; i++) {
    const y = GROUND - 72 + i * 19
    const w = 44
    const right = i % 2 === 0
    c.fillStyle = '#c99a5e'
    c.beginPath()
    c.moveTo(x - (right ? 14 : w), y)
    c.lineTo(x + (right ? w : 14), y)
    if (right) c.lineTo(x + w + 9, y + 7)
    c.lineTo(x + (right ? w : 14), y + 14)
    c.lineTo(x - (right ? 14 : w), y + 14)
    if (!right) c.lineTo(x - w - 9, y + 7)
    c.fill()
    box(x + (right ? 14 : -22), y + 5, 8, 4, '#6e4523')
  }
  const up = Math.abs(Math.sin(t * 4)) * 5
  c.font = 'bold 30px "Trebuchet MS", sans-serif'
  c.textAlign = 'center'
  c.lineWidth = 6
  c.strokeStyle = '#120d1a'
  c.strokeText('?', x, GROUND - 82 - up)
  c.fillStyle = '#ffd15c'
  c.fillText('?', x, GROUND - 82 - up)
}
