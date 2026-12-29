// The worm: it moves two cells after every step of the group, sideways first. Trees stop everybody.
import { writeFileSync } from 'node:fs'
const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]
export function solve(p, crew, limit = 26) {
  const { w, h, trees, start, exit, hole } = p
  const T = new Set(trees), id = (x, y) => y * w + x
  const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h
  const worm = (wx, wy, x, y, n, away, cut) => {
    const free = (a, b) => inside(a, b) && (!T.has(id(a, b)) || id(a, b) === cut)
    for (let k = 0; k < n; k++) {
      if (wx === x && wy === y) break
      const s = away ? -1 : 1
      const dx = Math.sign(x - wx) * s, dy = Math.sign(y - wy) * s
      if (dx && free(wx + dx, wy)) wx += dx
      else if (dy && free(wx, wy + dy)) wy += dy
    }
    return [wx, wy]
  }
  const key = (s) => s.join()
  // x, y, wx, wy, used, cut, slow
  let level = new Map([[key([...start, ...hole, 0, -1, 0]), { s: [...start, ...hole, 0, -1, 0], n: 1, path: '' }]])
  const seen = new Set(level.keys())
  const HERO = ['claude', 'tofa', 'airis', 'barrel', 'wifi', 'herring']
  for (let t = 1; t <= limit; t++) {
    const next = new Map()
    let done = 0, ex = ''
    for (const { s, n, path } of level.values()) {
      const [x, y, wx, wy, used, cut, slow] = s
      for (const help of [null, ...crew]) {
        const bit = help ? 1 << HERO.indexOf(help) : 0
        if (used & bit) continue
        for (const [dx, dy] of DIR) {
          let nx = x + dx, ny = y + dy, c = cut
          const free = (a, b) => inside(a, b) && (!T.has(id(a, b)) || id(a, b) === c)
          if (help === 'claude') { if (!inside(nx, ny) || !T.has(id(nx, ny)) || id(nx, ny) === c) continue; c = id(nx, ny) }
          if (!free(nx, ny)) continue
          if (help === 'tofa') { if (!dx && !dy) continue; nx += dx; ny += dy; if (!free(nx, ny)) continue }
          if (nx === wx && ny === wy) continue
          const step = 'RLDU.'[DIR.findIndex((d) => d[0] === dx && d[1] === dy)]
          const p2 = path + (help ? help[0].toLowerCase() : '') + step
          if (nx === exit[0] && ny === exit[1]) { done += n; ex ||= p2; continue }
          const sl = help === 'airis' ? 3 : slow
          let a = wx, b = wy
          if (help === 'wifi') [a, b] = hole
          else if (help !== 'barrel') [a, b] = worm(wx, wy, nx, ny, sl > 0 ? 1 : 2, help === 'herring', c)
          if (a === nx && b === ny) continue
          const q = [nx, ny, a, b, used | bit, c, Math.max(0, sl - 1)], k = key(q)
          if (seen.has(k)) continue
          const had = next.get(k)
          if (had) had.n += n
          else next.set(k, { s: q, n, path: p2 })
        }
      }
    }
    if (done) return { steps: t, ways: done, path: ex }
    for (const k of next.keys()) seen.add(k)
    level = next
    if (!level.size || level.size > 400000) return null
  }
  return null
}
export const CREWS = [[], ['claude', 'tofa', 'airis'], ['claude', 'tofa', 'airis', 'barrel'], ['claude', 'tofa', 'airis', 'barrel', 'wifi'], ['claude', 'tofa', 'airis', 'barrel', 'wifi', 'herring']]
export function draw(p) {
  return Array.from({ length: p.h }, (_, y) => Array.from({ length: p.w }, (_, x) => p.start[0] === x && p.start[1] === y ? 'S' : p.exit[0] === x && p.exit[1] === y ? 'E' : p.hole[0] === x && p.hole[1] === y ? 'W' : p.trees.includes(y * p.w + x) ? '#' : '.').join('')).join('\n')
}
if (process.argv[2]) {
  const [w, h, n, seed, ms] = process.argv.slice(2).map(Number)
  let r = seed
  const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647)
  const t0 = Date.now(), good = []
  let tried = 0
  while (Date.now() - t0 < ms) {
    tried++
    const start = [0, Math.floor(rnd() * h)], exit = [w - 1, Math.floor(rnd() * h)], hole = [2 + Math.floor(rnd() * (w - 3)), Math.floor(rnd() * h)]
    const bad = new Set([start, exit, hole].map(([x, y]) => y * w + x)), trees = []
    while (trees.length < n) { const c = Math.floor(rnd() * w * h); if (!bad.has(c)) { bad.add(c); trees.push(c) } }
    const p = { w, h, trees, start, exit, hole }
    const zero = solve(p, [], 30)
    if (!zero || zero.steps < w + 5) continue
    const all = [zero, ...CREWS.slice(1, 3).map((c) => solve(p, c))]
    if (all.some((q) => !q)) continue
    const [a, b, c] = all.map((q) => q.steps)
    if (b >= a || c >= b || a - c < 5) continue
    good.push({ p, all, score: (a - c) * 2 + Math.min(b - c, 3) * 2 - Math.log2(all[1].ways + all[2].ways) })
  }
  good.sort((a, b) => b.score - a.score)
  console.log(`tried ${tried}, good ${good.length}`)
  for (const { p, all } of good.slice(0, 3)) {
    console.log(draw(p)); console.log(all.map((q) => `${q.steps} (${q.ways}) ${q.path}`).join('\n'))
    console.log(JSON.stringify(p), '\n')
  }
}
