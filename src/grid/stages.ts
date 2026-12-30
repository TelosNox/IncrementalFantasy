// The rooms the tasks take place in. Drawn in the units of the board, and larger than it: the walls go on as far as there is room.
import { box, c, meteor, mix, noise, oval } from '../journey/draw'

/** How far a room goes on around the board. */
export const AROUND = { x: 320, y: 160 }

/** Everything on even numbers: the pictures have pixels of that size. */
const even = (x: number): number => Math.round(x / 2) * 2

const BOTTLES = ['#6f9a72', '#d2b25a', '#a8584c', '#5f86a8']
function shelf(x: number, y: number, w: number, seed: number): void {
  for (let i = 0; i * 12 < w - 8; i++) {
    const h = 14 + even(noise(i, seed) * 6)
    box(x + 5 + i * 12, y - h, 6, h, BOTTLES[Math.floor(noise(i, seed + 1) * 4)])
    box(x + 7 + i * 12, y - h - 4, 2, 4, '#c9b79c')
  }
  box(x, y, w, 4, '#785336')
  box(x, y + 4, w, 2, '#33231c')
}

/** A bar after dark. `floor` is where the wall ends, `left` how much is left of the time until the Meteor falls. */
export function barRoom(floor: number, left: number): void {
  const [from, to, top] = [-AROUND.x, 520 + AROUND.x, -AROUND.y]
  box(from, top, to - from, floor - top, '#53382d')
  // Boards on the wall, no two alike.
  for (let x = from, i = 0; x < to; x += 26, i++) {
    box(x, top, 26, floor - top, ['#53382d', '#4c3329', '#573b30'][Math.floor(noise(i, 40) * 3)])
    box(x, top, 2, floor - top, '#422c25')
  }
  box(from, floor - 22, to - from, 2, '#6b4a3b')
  box(from, floor - 20, to - from, 20, '#3b2821')
  // The window, and what is coming closer behind it.
  for (const x of [196, -230, 616]) {
    box(x, -14, 128, 62, '#8a6a44')
    box(x + 2, -12, 124, 58, '#b08d5e')
    c.save()
    c.beginPath()
    c.rect(x + 6, -8, 116, 50)
    c.clip()
    box(x + 6, -8, 116, 50, '#1b2140')
    c.translate(x - 200, 0)
    for (let i = 0; i < 26; i++) box(206 + even(noise(i, 50) * 112), -8 + even(noise(i, 51) * 34), 2, 2, `rgba(255,250,230,${0.3 + noise(i, 52) * 0.6})`)
    for (let i = 0; i < 12; i++) box(206 + i * 10, 42 - 6 - even(noise(i, 53) * 14), 10, 30, i % 2 ? '#10142b' : '#141934')
    c.translate(200 - x, 0)
    if (x === 196) meteor(x + 84, 14, mix(15, 5, left), 0.4)
    c.restore()
    box(x + 62, -10, 4, 54, '#b08d5e')
    box(x + 4, 16, 120, 4, '#b08d5e')
    box(x - 4, 48, 136, 4, '#9d8262')
  }
  for (const [x, y, w, k] of [[18, 14, 150, 1], [18, 46, 150, 2], [352, 14, 150, 3], [352, 46, 150, 4], [-90, 14, 80, 5], [-90, 46, 80, 6], [530, 14, 76, 7], [530, 46, 76, 8]]) shelf(x, y, w, k)
  // Only the guests stand in the light.
  box(from, top, to - from, floor - top, 'rgba(27,17,12,.42)')
  // The floor.
  box(from, floor, to - from, 400, '#2a1b14')
  for (let y = floor, i = 0; y < floor + 260; y += 10 + i * 4, i++) box(from, y, to - from, 2, '#1e130d')
  for (let i = 0; i < 60; i++) box(from + even(noise(i, 60) * (to - from)), floor + 4 + even(noise(i, 61) * 60), 14, 2, '#33231c')
  // Light from above, where the guests stand.
  for (const x of [87, 260, 433]) for (const [r, a] of [[120, 0.05], [84, 0.06], [50, 0.07]]) oval(x, floor + 26, r, r * 0.24, `rgba(255,205,120,${a})`)
}

/** A smithy: the fire in the middle, the anvil in front of it. `rest` is where the sword lies, `bench` where the workbench begins, `mid` what it all is centred on. */
export function smithy(mid: number, rest: number, bench: number, wedge: boolean): void {
  const [from, to, top] = [-AROUND.x, 660 + AROUND.x, -AROUND.y]
  box(from, top, to - from, bench - top, '#382624')
  for (let y = top, j = 0; y < bench; y += 18, j++) for (let x = from - (j % 2) * 20, i = 0; x < to; x += 40, i++) box(x, y, 38, 16, ['#4b322f', '#432c29', '#432c29', '#523835'][Math.floor(noise(i, j + 80) * 4)])
  // The chimney, the arch and the fire in it.
  box(mid - 190, top, 380, bench - top, '#30201e')
  for (let y = top, j = 0; y < bench; y += 22, j++) for (const x of [mid - 186, mid + 146]) box(x, y, 40, 20, j % 2 ? '#5d4440' : '#543c39')
  box(mid - 200, -34, 400, 12, '#6b504a')
  box(mid - 200, -22, 400, 4, '#2b1b19')
  box(mid - 140, 2, 280, bench, '#150b09')
  box(mid - 124, -8, 248, 12, '#150b09')
  for (const [r, color] of [[140, '#3a1a10'], [118, '#6e2c14'], [92, '#b04a1c']] as const) oval(mid, bench + 6, r, r * 1.5, color)
  for (let x = mid - 132, i = 0; x < mid + 132; x += 6, i++) {
    const near = 1 - Math.abs(x + 3 - mid) / 150
    const h = even((96 + noise(i, 90) * 130) * near)
    box(x, bench - h, 6, h, '#d9642a')
    box(x, bench - even(h * 0.68), 6, h, '#ffa23f')
    box(x, bench - even(h * 0.36), 6, h, '#ffe08a')
  }
  // Tools on the left, swords nobody has picked up on the right.
  for (const x of [mid - 312, mid + 208, mid - 520, mid + 420]) box(x, 2, 104, 4, '#6b4a35')
  for (let i = 0; i < 5; i++) for (const at of [mid - 304, mid + 428]) {
    const [x, h] = [at + i * 20, 22 + even(noise(i, 91) * 16)]
    box(x, 6, 4, h, '#7d5a40')
    box(x - 4, 6 + h, 12, 8, i % 2 ? '#8a94a6' : '#5a6172')
  }
  for (let i = 0; i < 5; i++) for (const at of [mid + 216, mid - 512]) {
    const [x, h] = [at + i * 20, 30 + even(noise(i, 92) * 18)]
    box(x, 6, 4, 6, '#6b4a35')
    box(x - 4, 12, 12, 4, '#d2a63c')
    box(x - 2, 16, 8, h, '#8a94a6')
    box(x, 16 + h, 4, 4, '#8a94a6')
    box(x - 2, 16, 2, h, '#c3ccda')
  }
  // The anvil.
  const slab = rest + (wedge ? 18 : 0)
  if (wedge) for (let i = 0; i < 9; i++) box(mid - 2 - i * 2, rest + i * 2, 4 + i * 4, 2, i < 2 ? '#c3ccda' : '#8a94a6')
  box(mid - 78, slab, 160, 14, '#4a5162')
  box(mid - 78, slab, 160, 4, '#9aa5b8')
  box(mid - 104, slab + 2, 26, 6, '#5a6172')
  box(mid - 92, slab + 8, 14, 4, '#4a5162')
  box(mid - 32, slab + 14, 66, 60, '#363c4a')
  box(mid - 32, slab + 14, 6, 60, '#5a6172')
}

/** Inside a reactor: pipes full of green tea, and doors on a wall that ends at `floor`. */
export function pumpHall(floor: number): void {
  const [from, to, top] = [-AROUND.x, 620 + AROUND.x, -AROUND.y]
  for (let x = from, i = 0; x < to; x += 62, i++) {
    box(x, top, 62, floor - top, ['#293847', '#2c3d4d', '#263442'][Math.floor(noise(i, 100) * 3)])
    box(x, top, 2, floor - top, '#1b242c')
    for (let y = top + 12; y < floor; y += 40) (box(x + 6, y, 2, 2, '#55636f'), box(x + 56, y, 2, 2, '#55636f'))
  }
  const pipe = (y: number, h: number, seed: number) => {
    box(from, y, to - from, h, '#454f56')
    box(from, y, to - from, 2, '#7a868f')
    box(from, y + h - 4, to - from, 4, '#222d36')
    for (let x = from + even(noise(seed) * 60), i = 0; x < to; x += 104, i++) {
      box(x, y - 2, 8, h + 4, '#606b74')
      box(x + 6, y - 2, 2, h + 4, '#222d36')
      // A window in the pipe: the tea runs through it.
      if (i % 2) continue
      box(x + 28, y + 2, 48, h - 6, '#143326')
      box(x + 28, y + 4 + (seed % 2) * 2, 48, h - 8 - (seed % 2) * 2, '#58d98c')
      box(x + 28 + even(noise(i, seed) * 36), y + 4 + (seed % 2) * 2, 8, 2, '#c9ffdf')
    }
  }
  pipe(-72, 26, 3)
  pipe(-34, 20, 4)
  pipe(0, 14, 5)
  for (let x = from + 34, i = 0; x < to; x += 124, i++) {
    box(x, -14, 10, 14, '#454f56')
    box(x, -14, 2, 14, '#7a868f')
    if (i % 2) box(x - 4, -8, 18, 4, '#a8584c')
  }
  // The floor, with a line nobody waits behind.
  box(from, floor, to - from, 400, '#161d23')
  box(from, floor, to - from, 4, '#3a4854')
  for (let y = floor + 14, i = 0; y < floor + 260; y += 14 + i * 3, i++) box(from, y, to - from, 2, '#1f2932')
  for (let x = from; x < to; x += 20) box(x, floor + 10, 12, 4, '#8a6f2a')
  for (let i = 0; i < 9; i++) oval(from + noise(i, 110) * (to - from), floor + 30 + noise(i, 111) * 50, 16 + noise(i, 112) * 22, 4, 'rgba(88,217,140,.16)')
}
