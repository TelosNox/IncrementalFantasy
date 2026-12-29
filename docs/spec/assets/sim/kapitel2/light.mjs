// Light: one beam through the window, everybody holds a mirror. How many crystals shine?
const [seed0, ms] = process.argv.slice(2).map(Number)
let r = seed0; const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647)
const W = 8, H = 5
const PIECE = { claude: '/', herring: '\\', airis: 'Y', barrel: '\\', vincent: '/', cider: '*' }
const CREWS = [['claude', 'airis', 'herring'], ['claude', 'airis', 'herring', 'barrel'], ['claude', 'airis', 'herring', 'barrel', 'vincent']]
function shine(p, at) {
  const lit = new Set(), seen = new Set(), rays = [[-1, p.row, 1, 0]]
  while (rays.length) { let [x, y, dx, dy] = rays.pop()
    for (;;) { x += dx; y += dy; if (x < 0 || y < 0 || x >= W || y >= H || p.walls.has(y * W + x)) break
      const k = [x, y, dx, dy].join(); if (seen.has(k)) break; seen.add(k); lit.add(y * W + x)
      const m = at.get(y * W + x); if (m === '/') [dx, dy] = [-dy, -dx]; else if (m === '\\') [dx, dy] = [dy, dx]; else if (m === 'Y') rays.push([x, y, -dy, -dx]) } }
  return lit
}
const count = (p, lit) => p.crystals.filter((c) => lit.has(c)).length
function best(p, crew) {
  let top = 0; const keys = new Set(), seen = new Set()
  const go = (at, left) => {
    const key = [...at].sort().join(); if (seen.has(key + left.length)) return; seen.add(key + left.length)
    const lit = shine(p, at), n = count(p, lit)
    if (n > top) top = n, keys.clear(); if (n === top) keys.add(key)
    for (const who of left) for (const c of lit) if (!at.has(c) && !p.crystals.includes(c)) go(new Map(at).set(c, PIECE[who]), left.filter((q) => q !== who))
  }
  go(new Map(), crew); return { top, ways: keys.size }
}
/** Everybody where the most crystals light up right now. */
function plain(p, crew) { const at = new Map(); for (const who of crew) { let b = [count(p, shine(p, at)), null]; for (const c of shine(p, at)) if (!at.has(c) && !p.crystals.includes(c)) { const n = count(p, shine(p, new Map(at).set(c, PIECE[who]))); if (n > b[0]) b = [n, c] } if (b[1] !== null) at.set(b[1], PIECE[who]) } return count(p, shine(p, at)) }
const t0 = Date.now(), good = []; let tried = 0
while (Date.now() - t0 < ms) {
  const cells = Array.from({ length: W * H }, (_, i) => i), take = (n) => Array.from({ length: n }, () => cells.splice(Math.floor(rnd() * cells.length), 1)[0])
  const p = { row: Math.floor(rnd() * H), walls: new Set(take(7)), crystals: take(8) }; tried++
  const a = best(p, CREWS[0]); if (a.top < 4) continue
  const b = best(p, CREWS[1]); if (b.top <= a.top || b.top < 6) continue
  good.push({ p, a, b, g: plain(p, CREWS[1]) })
}
good.sort((x, y) => x.b.ways + x.a.ways - y.b.ways - y.a.ways)
console.log(`tried ${tried}, good ${good.length}, one after the other gets the best in ${good.filter((q) => q.g === q.b.top).length}`)
for (const { p, a, b, g } of good.slice(0, 2)) { console.log(Array.from({ length: H }, (_, y) => (y === p.row ? '=> ' : '   ') + Array.from({ length: W }, (_, x) => (p.walls.has(y * W + x) ? '#' : p.crystals.includes(y * W + x) ? 'o' : '.')).join(' ')).join('\n')); console.log(`three ${a.top} of 8 (${a.ways}), four ${b.top} (${b.ways}), one after the other ${g}`) }
