// The places the new games are played in. Drawn in the units of the board, and larger than it, like the rooms of the first two chapters.
import { AROUND } from '../grid/stages'
import { box, c, noise, oval } from '../journey/draw'

/** Everything on even numbers: the pictures have pixels of that size. */
const even = (x: number): number => Math.round(x / 2) * 2

/** A mountain in steps, with snow on top. */
function mountain(x: number, foot: number, h: number, color: string, snow: string): void {
  for (let y = 0; y < h; y += 4) {
    const half = even((y + 4) * 1.5 + noise(y, x) * 8)
    box(x - half, foot - h + y, half * 2, 4, y < h * 0.3 - noise(y, x + 1) * 6 ? snow : color)
  }
}

/** The village below Mount Nibble, on the one night it is not cold there. `top` is where the houses begin. */
export function nibble(w: number, top: number): void {
  const [from, to, high] = [-AROUND.x, w + AROUND.x, -AROUND.y]
  const sky = ['#191533', '#201938', '#2c1d3d', '#3f2340', '#5a2b3f', '#7a363a']
  sky.forEach((color, i) => box(from, high + ((top - high) / sky.length) * i, to - from, (top - high) / sky.length + 1, color))
  for (let i = 0; i < 90; i++) box(from + even(noise(i, 200) * (to - from)), high + even(noise(i, 201) * (top - high - 60)), 2, 2, `rgba(255,244,224,${0.25 + noise(i, 202) * 0.6})`)
  for (const [x, h] of [[-250, 40], [-130, 58], [20, 38], [150, 60], [262, 34], [400, 66], [545, 44], [690, 58], [830, 36]] as const) mountain(x, top - 6, h, '#2a2145', '#a9a3cc')
  for (let x = from; x < to; x += 14) box(x, top - 12 - even(noise(x, 203) * 8), 14, 30, '#1c1a30')
  box(from, top - 8, to - from, 500, '#26302f')
  for (let i = 0; i < 260; i++) box(from + even(noise(i, 204) * (to - from)), top + even(noise(i, 205) * 460), noise(i, 206) < 0.5 ? 4 : 6, 2, noise(i, 207) < 0.5 ? '#303d38' : '#1f2828')
}

/** Under the roof of a very old house. The floor lies between `left` and `right`. */
export function underTheRoof(w: number, h: number, left: number, top: number): void {
  const [from, to, high] = [-AROUND.x, w + AROUND.x, -AROUND.y]
  box(from, high, to - from, h + 2 * AROUND.y, '#171017')
  // The boards of the roof.
  for (let y = high, i = 0; y < top - 4; y += 16, i++) {
    box(from, y, to - from, 16, i % 2 ? '#33241f' : '#3a2923')
    box(from, y, to - from, 2, '#271a17')
  }
  // The window, and the night behind it.
  const mid = w / 2
  oval(mid, 8, 36, 36, '#6a4c38')
  oval(mid, 8, 30, 30, '#26375c')
  for (let i = 0; i < 9; i++) box(mid - 24 + even(noise(i, 210) * 46), -12 + even(noise(i, 211) * 34), 2, 2, '#fff4e0')
  oval(mid + 10, 2, 9, 9, '#f6e7b8')
  oval(mid + 14, -1, 8, 8, '#26375c')
  box(mid - 2, -24, 4, 64, '#6a4c38')
  box(mid - 32, 6, 64, 4, '#6a4c38')
  // Rafters.
  for (const x of [left - 60, left + 60, w - left - 72, w - left + 48]) {
    box(x, high, 12, top - 4 - high, '#523a2d')
    box(x, high, 3, top - 4 - high, '#6b4d3b')
  }
  box(from, top - 12, to - from, 10, '#5d4333')
  box(from, top - 12, to - from, 2, '#7a5a45')
  // Around the edge the floor still holds. In the middle there is only the dark below it.
  for (let y = top - 2, j = 0; y < top + 620; y += 18, j++) {
    box(from, y, to - from, 18, j % 2 ? '#3a281f' : '#402d23')
    box(from, y + 16, to - from, 2, '#281b16')
    for (let x = from + even(noise(j, 216) * 230); x < to; x += 232) box(x, y, 2, 16, '#281b16')
  }
  box(left - 6, top - 2, w - 2 * left + 10, h - top - 4, '#0b070c')
  box(left - 6, top - 2, w - 2 * left + 10, 4, '#050305')
  // What stands around: boxes, trunks and things under sheets.
  for (let i = 0; i < 26; i++) {
    const side = i % 2
    const x = side ? w - left + 14 + even(noise(i, 212) * 280) : left - 44 - even(noise(i, 212) * 280)
    const y = top + 18 + i * 14
    const [bw, bh] = [26 + even(noise(i, 213) * 14), 18 + even(noise(i, 214) * 14)]
    const color = ['#6d4c34', '#7a6248', '#57483f', '#8b8578'][Math.floor(noise(i, 215) * 4)]
    box(x, y - bh, bw, bh, color)
    box(x, y - bh, bw, 2, '#ffffff22')
    box(x, y - 2, bw, 2, '#00000055')
    if (color !== '#8b8578') box(x + even(bw / 2) - 2, y - bh, 4, bh, '#00000033')
  }
}

const LAMPS = ['#ffd15c', '#ff7ac0', '#7ee0ff', '#a8ff9c']
/** Strings of lights between two heights. */
function lights(y: number, seed: number): void {
  for (let x = -AROUND.x; x < 760 + AROUND.x; x += 16) {
    const dip = Math.abs(((x + seed * 60 + 3200) % 160) - 80)
    box(x, y + 14 - even(dip / 6), 16, 2, '#1a1030')
    box(x + 6, y + 16 - even(dip / 6), 4, 4, LAMPS[((x / 16 + seed) % 4 + 4) % 4 | 0])
  }
}
/** The big hall of the Fizz Saucer, with stripes and lights. `floor` is where the wall ends. */
export function saucer(w: number, floor: number): void {
  const [from, to, high] = [-AROUND.x, w + AROUND.x, -AROUND.y]
  for (let x = from, i = 0; x < to; x += 40, i++) {
    box(x, high, 40, floor - high, i % 2 ? '#35204f' : '#3f2660')
    box(x, high, 2, floor - high, '#2b1a42')
  }
  for (let i = 0; i < 46; i++) oval(from + noise(i, 220) * (to - from), high + noise(i, 221) * (floor - high), 3 + noise(i, 222) * 7, 3 + noise(i, 222) * 7, `rgba(255,190,240,${0.05 + noise(i, 223) * 0.08})`)
  lights(-44, 1)
  lights(-18, 3)
  box(from, floor, to - from, 500, '#1d1230')
  for (let y = floor, j = 0; y < floor + 260; y += 20, j++) for (let x = from + (j % 2) * 40; x < to; x += 80) box(x, y, 40, 20, '#271840')
  box(from, floor, to - from, 4, '#7a52a8')
}

/** The arena: rows of heads in the dark, and light on the sand. `floor` is where the sand begins. */
export function arena(w: number, mid: number, floor: number): void {
  const [from, to, high] = [-AROUND.x, w + AROUND.x, -AROUND.y]
  box(from, high, to - from, floor - high, '#20152f')
  for (let row = 0; row < 9; row++) {
    const y = floor - 26 - row * 26
    if (y < high) break
    box(from, y + 12, to - from, 14, row % 2 ? '#2b1c40' : '#302046')
    for (let x = from + (row % 2) * 12, i = 0; x < to; x += 24, i++) {
      if (noise(i, 230 + row) < 0.16) continue
      const color = ['#3b2955', '#44305f', '#372750', '#4d3568'][Math.floor(noise(i, 240 + row) * 4)]
      const up = even(noise(i, 250 + row) * 5)
      oval(x + 11, y + 4 - up, 7, 8, color)
      oval(x + 11, y + 20 - up, 12, 10, color)
    }
  }
  c.save()
  for (const x of [mid - 150, mid + 150]) {
    c.fillStyle = 'rgba(255,226,150,.07)'
    c.beginPath()
    c.moveTo(x, high)
    c.lineTo(mid - 110 + (x - mid) * 0.2, floor + 30)
    c.lineTo(mid + 110 + (x - mid) * 0.2, floor + 30)
    c.fill()
  }
  c.restore()
  box(from, floor - 8, to - from, 8, '#7a4a35')
  for (let x = from; x < to; x += 32) box(x, floor - 8, 16, 8, '#c9b49a')
  box(from, floor, to - from, 500, '#4a3527')
  for (let i = 0; i < 150; i++) box(from + even(noise(i, 260) * (to - from)), floor + 4 + even(noise(i, 261) * 300), 8, 2, noise(i, 262) < 0.5 ? '#5a4231' : '#3c2a1f')
  oval(mid, floor + 24, 130, 20, 'rgba(255,214,140,.16)')
}

/** The far end of the attic, where nobody has been for three thousand years. The floor holds, from `floor` on. */
export function storage(w: number, floor: number): void {
  const [from, to, high] = [-AROUND.x, w + AROUND.x, -AROUND.y]
  for (let y = high, i = 0; y < floor; y += 18, i++) {
    box(from, y, to - from, 18, i % 2 ? '#2b2438' : '#30283f')
    box(from, y, to - from, 2, '#211b2c')
  }
  for (const x of [w * 0.12, w * 0.5, w * 0.88]) {
    box(even(x) - 8, high, 16, floor - high, '#4b3b42')
    box(even(x) - 8, high, 4, floor - high, '#665159')
  }
  // Moonlight through a hole in the roof.
  for (const [r, a] of [[210, 0.05], [150, 0.06], [90, 0.07]] as const) oval(w / 2, floor - 90, r, r * 0.8, `rgba(170,190,255,${a})`)
  // What the ancients called storage.
  for (let i = 0; i < 16; i++) {
    const [x, s] = [from + even(noise(i, 320) * (to - from)), 26 + even(noise(i, 321) * 26)]
    box(x, floor - s, s, s, ['#5e4a35', '#6b553c', '#4f4038'][i % 3])
    box(x, floor - s, s, 4, '#83694b')
    box(x + even(s / 2) - 2, floor - s, 4, s, '#41332a')
  }
  box(from, floor, to - from, 500, '#3b2c2c')
  for (let y = floor, i = 0; y < floor + 300; y += 14 + i * 3, i++) box(from, y, to - from, 2, '#291e20')
  for (let i = 0; i < 90; i++) box(from + even(noise(i, 322) * (to - from)), floor + 4 + even(noise(i, 323) * 150), 12, 2, '#4a393a')
}

/** Costa del Sofa in the evening. The sand begins at `sand`. */
export function beach(w: number, sand: number): void {
  const [from, to, high] = [-AROUND.x, w + AROUND.x, -AROUND.y]
  const sea = sand - 74
  const sky = ['#2a2350', '#3b2b5e', '#553567', '#7a426b', '#a5566a', '#cf7665']
  sky.forEach((color, i) => box(from, high + ((sea - high) / sky.length) * i, to - from, (sea - high) / sky.length + 1, color))
  oval(w * 0.31, sea - 4, 46, 46, '#ffcf8a')
  box(from, sea, to - from, 90, '#2c4a73')
  for (let i = 0; i < 120; i++) box(from + even(noise(i, 300) * (to - from)), sea + 2 + even(noise(i, 301) * 66), 10 + even(noise(i, 302) * 18), 2, noise(i, 303) < 0.5 ? '#3d628f' : '#243d63')
  for (let i = 0; i < 9; i++) box(even(w * 0.31 - 26 + i * 3 + noise(i, 304) * 12), sea + 4 + i * 8, even(48 - i * 5), 2, '#ffcf8a')
  for (let x = from; x < to; x += 8) box(x, sand - 8 - even((Math.sin(x / 37) + 1) * 3), 8, 6, '#dfe9ee')
  box(from, sand - 4, to - from, 500, '#c69a68')
  for (let i = 0; i < 240; i++) box(from + even(noise(i, 305) * (to - from)), sand + 2 + even(noise(i, 306) * 320), 4, 2, noise(i, 307) < 0.5 ? '#d8b180' : '#ae8453')
}
