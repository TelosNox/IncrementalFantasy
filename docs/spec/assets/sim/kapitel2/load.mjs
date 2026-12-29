// Loading: which crates go into the hold, and where? This side up: nobody may turn them.
const [seed0, ms] = process.argv.slice(2).map(Number)
let r = seed0; const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647)
const W = 5, H = 4, bit = (x, y) => 1 << (y * W + x)
const norm = (c) => { const a = Math.min(...c.map((q) => q[0])), b = Math.min(...c.map((q) => q[1])); return c.map(([x, y]) => [x - a, y - b]) }
const crate = (n) => { const c = [[0, 0]]; while (c.length < n) { const [x, y] = c[Math.floor(rnd() * c.length)], [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(rnd() * 4)]; if (!c.some((q) => q[0] === x + dx && q[1] === y + dy)) c.push([x + dx, y + dy]) } return norm(c) }
const spots = (c) => { const w = Math.max(...c.map((q) => q[0])), h = Math.max(...c.map((q) => q[1])), out = []; for (let y = 0; y + h < H; y++) for (let x = 0; x + w < W; x++) out.push(c.reduce((n, q) => n | bit(q[0] + x, q[1] + y), 0)); return out }
const turn = (c) => norm(c.map(([x, y]) => [-y, x]))
const around = (m) => { let n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m & bit(x, y)) { if (x) n |= bit(x - 1, y); if (x < W - 1) n |= bit(x + 1, y); if (y) n |= bit(x, y - 1); if (y < H - 1) n |= bit(x, y + 1) } return n & ~m }
/** The best load, and how many different ones there are. */
function best(p, crew) {
  const has = (w) => crew.includes(w)
  const base = p.crates.map((c) => [...new Set(spots(c.cells))]), turned = p.crates.map((c) => { const t = [turn(c.cells)]; t.push(turn(t[0])); t.push(turn(t[1])); return [...new Set(t.flatMap(spots))].filter((m) => !base[p.crates.indexOf(c)].includes(m)) })
  let top = 0, ways = 0
  const total = p.crates.map((_, i) => p.crates.slice(i).reduce((n, c) => n + c.worth, 0)).concat(0)
  const go = (i, full, sum, carried, spun, put) => {
    if (sum + total[i] + (has('airis') ? 8 : 0) < top) return
    if (i === p.crates.length) {
      let v = sum
      if (has('airis')) { let f = 0; for (let k = 0; k < W * H; k++) if (!(full & (1 << k))) f = Math.max(f, put.filter((m) => around(1 << k) & m).length); v += 2 * f }
      if (v > top) top = v, ways = 0
      if (v === top) ways++
      return
    }
    const w = p.crates[i].worth
    for (const m of base[i]) if (!(full & m)) go(i + 1, full | m, sum + w, carried, spun, [...put, m])
    if (has('tofa') && !spun) for (const m of turned[i]) if (!(full & m)) go(i + 1, full | m, sum + w, carried, true, [...put, m])
    if (has('barrel') && !carried) go(i + 1, full, sum + w, true, spun, put)
    go(i + 1, full, sum, carried, spun, put)
  }
  const beams = has('claude') ? p.beams : [null]
  let res = null
  for (const cut of beams) { top = res?.top ?? 0; ways = 0; go(0, p.beams.filter((b) => b !== cut).reduce((n, [x, y]) => n | bit(x, y), 0), 0, false, false, []); if (!res || top > res.top) res = { top, ways }; else if (top === res.top) res.ways += ways }
  return res
}
/** The most valuable for its size first, wherever it fits. */
function plain(p) { let full = p.beams.reduce((n, [x, y]) => n | bit(x, y), 0), v = 0; for (const c of [...p.crates].sort((a, b) => b.worth / b.cells.length - a.worth / a.cells.length)) { const m = spots(c.cells).find((q) => !(q & full)); if (m !== undefined) full |= m, v += c.worth } return v }
const t0 = Date.now(), good = []; let tried = 0
while (Date.now() - t0 < ms) {
  const beams = [[Math.floor(rnd() * W), Math.floor(rnd() * H)], [Math.floor(rnd() * W), Math.floor(rnd() * H)]]
  if (Math.abs(beams[0][0] - beams[1][0]) + Math.abs(beams[0][1] - beams[1][1]) < 2) continue
  const crates = [5, 4, 4, 4, 3, 3, 2].map((n) => ({ cells: crate(n), worth: n * 2 + Math.floor(rnd() * 5) - 1 }))
  const p = { beams, crates }; tried++
  const a = best(p, []), b = best(p, ['claude', 'tofa', 'airis']), c = best(p, ['claude', 'tofa', 'airis', 'barrel']), g = plain(p)
  good.push({ p, a, b, c, g, score: (1 - g / a.top) * 60 + (c.top - b.top) + (b.top - a.top) - Math.log2(b.ways + c.ways) * 2 })
}
good.sort((a, b) => b.score - a.score)
const mean = (f) => (good.reduce((n, q) => n + f(q), 0) / good.length).toFixed(2)
console.log(`tried ${tried}; on average: nobody ${mean((q) => q.a.top)}, three ${mean((q) => q.b.top)}, with Barrel ${mean((q) => q.c.top)}, best value first gets ${mean((q) => q.g / q.a.top)} of the best, different best loads ${mean((q) => q.b.ways)}`)
for (const { p, a, b, c, g } of good.slice(0, 2)) console.log(`nobody ${a.top} (${a.ways}), three ${b.top} (${b.ways}), with Barrel ${c.top} (${c.ways}), best value first ${g}\n${JSON.stringify(p)}`)
