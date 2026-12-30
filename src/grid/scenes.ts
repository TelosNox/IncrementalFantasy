// The paintings: one small strip for the way, and the few scenes of the story.
import { GROUND, bob, box, burst, c, easeIn, figure, meteor, mix, noise, orb, part, place, shake, speedLines, sprite, stars, veil } from '../journey/draw'
import { hatch, intro, jump, reunion, type Scene } from '../journey/scenes'
import { BIRDS, CHAPTERS, node, typeOf, type ChapterId, type NodeId, type SceneId } from './content'

const CITY = CHAPTERS[1].all
const LAND = CHAPTERS[2].all
/** The land from its first to its last place. */
const AREAS: [NodeId, string][] = [['door', 'quaintsville'], ['farm', 'ranch'], ['road', 'squelchlands'], ['mine', 'ore_snore'], ['valley', 'condo'], ['wood', 'ranch'], ['pick', 'port_bombast']]
import type { Run } from './engine'
import type { HeroId } from './puzzles'

const area = (id: NodeId): string => {
  if (node(id).puzzle?.type === 'forge') return 'forge'
  if (node(id).puzzle?.type === 'bar') return 'bar'
  if (LAND.includes(id)) return AREAS.findLast(([from]) => LAND.indexOf(id) >= LAND.indexOf(from))![1]
  const i = CITY.indexOf(id)
  return i >= CITY.indexOf('reception') ? 'megacorp_tower' : i >= CITY.indexOf('cellar') ? 'bargain_bazaar' : 'reactor_row'
}
const DRAWN = ['reactor', 'bar_sign', 'ladder', 'suit', 'steps', 'train', 'sword', 'stache', 'skates', 'parcel', 'pigeon', 'laundry', 'boat', 'catwalk', 'planks', 'cart', 'dishes', 'queue', 'opener', 'pipes', 'flower', 'anchor', 'lift', 'fountain', 'sandwich', 'door', 'wheat', 'encore', 'road', 'goat', 'lamp', 'ore', 'condo', 'stones', 'sign', 'tree', 'dolphin', 'flag', 'uniform', 'medal', 'crates', 'gangway', 'gull', 'engine', 'porthole', 'window', 'claude']

/** The group on the way: walking, or getting something out of the way. */
export function wayScene(t: number, run: Run, crew: HeroId[]): void {
  const id = run.to ?? run.at
  const walks = run.phase === 'walk'
  place(area(id), walks ? -t * 120 : 0)
  if (run.phase === 'fall') {
    const p = 1 - run.sec / run.total
    meteor(mix(420, 224, p), mix(90, 200, easeIn(p)), mix(30, 150, easeIn(p)), t)
  }
  const n = node(id)
  const works = run.phase === 'work'
  const p = works ? 1 - run.sec / run.total : 0
  if (id !== CITY[0] && !walks && run.phase !== 'fall') {
    if (n.art === 'reactor') {
      for (let k = 0; k < 9; k++) orb(330 + noise(k) * 60, 236 - ((t * 40 + noise(k, 2) * 90) % 90), 4 + noise(k, 3) * 5, '#58d98c', '#eafff2')
      box(312, 170, 96, 66, '#41566b')
      box(322, 180, 76, 46, '#1c3a2c')
      box(322, 200 + Math.sin(t * 2) * 3, 76, 26, '#6ee7a0')
    } else if (run.to && !DRAWN.includes(n.art) && !crew.includes(n.art as HeroId)) {
      // Whoever was in the way is gone as soon as that is done, and nobody is there twice. Never mirrored: they look the same way in the task and on the map.
      const type = typeOf(id)
      if (!works || type === 'bird') sprite(n.art, 352, GROUND, 1.4, { up: bob(t, 2, 2, 5) })
      else if (type === 'worm') {
        // Back into its hole.
        c.save()
        c.beginPath()
        c.rect(0, 0, 448, GROUND + 4)
        c.clip()
        sprite(n.art, 352, GROUND + easeIn(p) * 130, 1.4)
        c.restore()
        burst(352, GROUND, p * 0.8, 12, ['#8a6a48', '#5b4028'], 120, 260, 6, 0.7)
      } else if (type === 'lure') {
        // It turns around and goes through the door of the stable, as in the task.
        const q = Math.min(1, p * 1.25)
        sprite(n.art, mix(352, 321, q), mix(GROUND, 193, q), mix(1.4, 0.5, q), { up: bob(t, 2, 6, 18) * (1 - q), flip: true, alpha: (1 - q) * 5 })
      }
      else {
        sprite(n.art, 352 + easeIn(p) * 150, GROUND, 1.4, { up: Math.sin(p * 3) * 40, turn: p * 4, mid: true })
        burst(330, 200, p * 0.8, 14, ['#fff', '#ffd977'], 180, 200, 7, 0.7)
      }
    }
  }
  const bird = BIRDS.find((item) => run.items.includes(item))
  if (bird) figure(node(bird as NodeId).art, 30, GROUND - 6, 1, { up: walks || works ? bob(t, 7, 7, 16) : bob(t, 7, 2, 5) })
  crew.forEach((who, i) => figure(who, 60 + i * 44 + (works ? Math.sin(p * Math.PI) * 120 : 0), GROUND + (i % 2) * 5, 1, { up: walks || works ? bob(t, i, 7, 16) : bob(t, i, 2, 5) }))
  if (walks) speedLines(t, 0.25, 12)
}

/** Right after a task. The more stars, the higher they jump. `wide` is how much of the picture can be seen. */
export function cheerScene(t: number, id: NodeId, crew: HeroId[], n: number, wide: number): void {
  // A little larger than usual, so that there is a sky for the stars.
  place(area(id), -56, -60, 316 / 128)
  veil('#120c24', n ? 0.25 : 0.5)
  const gap = Math.min(70, (wide - 24) / crew.length)
  crew.forEach((who, i) => {
    const up = n === 3 ? bob(t, i, 30, 9) : n === 2 ? bob(t, i, 13, 8) : n ? bob(t, i, 4, 6) : 0
    figure(who, 224 + (i - (crew.length - 1) / 2) * gap, GROUND + 6 + (i % 2) * 5, Math.min(1.35, gap / 50), { up, sy: n ? 1 : 0.88 })
  })
  if (n < 3) return
  const colors = ['#ffd15c', '#86f0ac', '#ff8a73', '#7fd8ff', '#ffb0d8']
  for (let i = 0; i < 90; i++) {
    const y = -80 + ((t * (90 + noise(i, 71) * 90) + noise(i, 72) * 340) % 340)
    if (t * 170 > y - 40) box(noise(i, 73) * 448 + Math.sin(t * 3 + i) * 9, y, 3 + (i % 3), Math.abs(Math.sin(t * 7 + i)) * 5 + 1, colors[i % colors.length])
  }
  for (const [x, y, from] of [[96, 20, 0.2], [224, -5, 0.36], [352, 20, 0.52]]) burst(x, y, t - from, 26, colors, 200, 180, 7, 1)
}

/** A place, and somebody new in the middle of it. */
const joins = (where: string, who: string, others: string[]): Scene => (t) => {
  place(where)
  others.forEach((id, i) => figure(id, 70 + i * 62, GROUND + 6, 1.4, { up: bob(t, i, 2, 5) }))
  const p = part(t, 0.4, 1)
  figure(who, mix(520, 330, p), GROUND + 6, 2, { up: p < 1 ? bob(t, 0, 10, 14) : bob(t, 1, 4, 5) })
}

const PAINT: Partial<Record<SceneId, Scene>> = {
  start: intro,
  meteor: (t) => {
    if (t < 1.1) {
      veil('#fff')
      return
    }
    jump(Math.min(t - 1.1, 60))
    veil('#fff', 1 - part(t, 1.1, 1.7))
  },
  tofa: joins('bar', 'tofa', ['claude', 'barrel']),
  reunion: (t) => {
    if (t < 2.2) {
      c.save()
      shake(t < 0.6 ? 6 : 0, t)
      veil('#1a1230')
      stars(-t * 300, 60)
      for (let i = 0; i < 9; i++) box(noise(i) * 448, ((t * 260 + noise(i, 1) * 300) % 330) - 40, 30 + noise(i, 2) * 40, 12, '#6b7688')
      sprite('claude', 224, 150 + Math.sin(t * 5) * 8, 2, { mid: true, turn: t * 3 })
      c.restore()
      return
    }
    reunion(['claude', 'barrel', 'tofa', 'severance', 'guard', 'vincent', 'cider'], 'barrel')(t - 2.2)
  },
  airis: (t) => {
    joins('quaintsville', 'airis', ['claude'])(t)
    for (let i = 0; i < 16; i++) box(20 + noise(i) * 410, 232 + noise(i, 1) * 20, 4, 4, i % 2 ? '#ffb4d0' : '#ffe08a')
  },
  suit: (t) => {
    place('bargain_bazaar')
    figure('barrel', 110, GROUND + 6, 1.6, { up: Math.abs(Math.sin(t * 14)) * 5 })
    figure('tofa', 196, GROUND + 6, 1.6, { up: Math.abs(Math.sin(t * 13 + 1)) * 4 })
    figure('bare', 330, GROUND + 6, 2)
    c.save()
    c.translate(330, 164)
    c.fillStyle = '#d99a3a'
    c.beginPath()
    c.arc(0, 0, 40, 0, 7)
    c.fill()
    c.fillStyle = 'rgba(35,57,77,.55)'
    c.beginPath()
    c.arc(0, 0, 25, 0, 7)
    c.fill()
    box(36, -26, 8, 50, '#6d8296')
    c.restore()
  },
  herring: joins('megacorp_tower', 'herring', ['claude', 'barrel', 'tofa', 'airis']),
  miles: (t) => {
    place('quaintsville', -t * 60)
    ;['claude', 'barrel', 'tofa', 'airis', 'herring'].forEach((id, i) => figure(id, 90 + i * 66, GROUND + 6, 1.5, { up: bob(t, i, 10, 18) }))
    speedLines(t, 0.4, 16)
  },
  won: (t) => {
    place('bargain_bazaar')
    ;['claude', 'barrel', 'tofa', 'airis', 'herring'].forEach((id, i) => figure(id, 90 + i * 66, GROUND + 6, 1.5, { up: Math.abs(Math.sin(t * 5 + i)) * 16 }))
    for (let i = 0; i < 40; i++) box(noise(i) * 448, (noise(i, 1) * 260 + t * (30 + noise(i, 2) * 40)) % 260, 4, 4, ['#ffd15c', '#86f0ac', '#ff9b8a', '#8fd0ff'][i % 4])
  },
  lost: (t) => {
    veil('#1a1230')
    stars(0, 50)
    meteor(224, 128, 70, t, 'bored')
  },
  end: (t) => {
    place('quaintsville', -t * 26)
    meteor(400, 60, 26, t, 'bored')
    ;['claude', 'barrel', 'tofa', 'airis', 'herring'].forEach((id, i) => figure(id, 90 + i * 66, GROUND + 6, 1.5, { up: bob(t, i, 6, 9) }))
  },
}
const FIRST = ['claude', 'tofa', 'airis']
const SIX = [...FIRST, 'barrel', 'wifi', 'herring']
/** The same moments in the Squelchlands. */
const LAND_PAINT: Partial<Record<SceneId, Scene>> = {
  start: (t) => {
    const p = part(t, 0.3, 1.6)
    place('quaintsville', -p * 60)
    meteor(380, 56, 20, t, 'bored')
    FIRST.forEach((id, i) => figure(id, mix(-40, 130 + i * 84, 1 - (1 - p) ** 3), GROUND + 6, 1.8, { up: p < 1 ? bob(t, i, 9, 14) : bob(t, i, 3, 5) }))
  },
  meteor: (t) => {
    veil('#fff')
    if (t < 1.1) return
    place('quaintsville')
    FIRST.forEach((id, i) => figure(id, 130 + i * 84, GROUND + 6, 1.8, { up: id === 'claude' ? bob(t, 0, 12, 9) : bob(t, i, 2, 5) }))
    veil('#fff', 1 - part(t, 1.1, 1.9))
  },
  barrel: joins('ore_snore', 'barrel', FIRST),
  reunion: (t) => {
    place('condo')
    ;['guard', 'vincent', 'cider', 'stache', 'boolinen'].forEach((id, i) => figure(id, 60 + i * 84, GROUND - 26, 1.1, { up: bob(t, i, 2, 4) }))
    ;['claude', 'tofa', 'airis', 'barrel'].forEach((id, i) => figure(id, 96 + i * 86, GROUND + 10, 1.6, { up: i ? Math.abs(Math.sin(t * 7 + i)) * 12 : bob(t, 0, 2, 5) }))
  },
  egg1: hatch('choco_milk', 'choco_dark', 'choco_mint'),
  egg2: hatch('choco_milk', 'choco_ice_lolly', 'choco_mouthwash'),
  wifi: joins('port_bombast', 'wifi', [...FIRST, 'barrel']),
  herring: joins('port_bombast', 'herring', [...FIRST, 'barrel', 'wifi']),
  miles: (t) => {
    place('ranch', -t * 90)
    SIX.forEach((id, i) => figure(id, 62 + i * 64, GROUND + 6, 1.4, { up: bob(t, i, 10, 18) }))
    speedLines(t, 0.4, 16)
  },
  won: (t) => {
    place('ranch')
    SIX.forEach((id, i) => figure(id, 62 + i * 64, GROUND + 6, 1.4, { up: Math.abs(Math.sin(t * 5 + i)) * 16 }))
    for (let i = 0; i < 40; i++) box(noise(i) * 448, (noise(i, 1) * 260 + t * (30 + noise(i, 2) * 40)) % 260, 4, 4, ['#ffd15c', '#86f0ac', '#ff9b8a', '#8fd0ff'][i % 4])
  },
  end: (t) => {
    place('port_bombast', -t * 18)
    meteor(mix(400, 330, part(t, 0, 6)), mix(40, 90, part(t, 0, 6)), 26, t, 'bored')
    SIX.forEach((id, i) => figure(id, 62 + i * 64, GROUND + 6 + Math.sin(t * 1.6 + i * 0.2) * 5, 1.4, { up: id === 'claude' ? 0 : bob(t, i, 6, 7), turn: Math.sin(t * 1.6) * 0.05 }))
  },
}
export const paintOf = (chapter: ChapterId, id: SceneId): Scene => (chapter === 2 && LAND_PAINT[id]) || PAINT[id]!
