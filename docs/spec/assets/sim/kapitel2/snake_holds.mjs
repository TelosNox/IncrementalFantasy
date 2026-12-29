// Boards for the snake where waiting is allowed, but never the first thing to do. A hold: a step after which the snake is still where it was.
// kind 1: one hold, away from our own corner. kind 2: no way through with a single hold.
const [seed0, ms, w, h, T, kind] = process.argv.slice(2).map(Number); let r = seed0
const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647), int = (n) => Math.floor(rnd() * n), t0 = Date.now(), good = []; let tried = 0
const N = w * h, id = (x, y) => y * w + x, X = (i) => i % w, Y = (i) => (i / w) | 0, dist = (a, b) => Math.abs(X(a) - X(b)) + Math.abs(Y(a) - Y(b))
const near = Array.from({ length: N }, (_, i) => { const o = [i], x = X(i), y = Y(i); if (x) o.push(i - 1); if (x < w - 1) o.push(i + 1); if (y) o.push(i - w); if (y < h - 1) o.push(i + w); return o })
const crawl = (stop, worm, to) => { let x = X(worm), y = Y(worm); for (let k = 0; k < 2 && id(x, y) !== to; k++) { const dx = Math.sign(X(to) - x), dy = Math.sign(Y(to) - y); if (dx && !stop[id(x + dx, y)]) x += dx; else if (dy && !stop[id(x, y + dy)]) y += dy; else break } return id(x, y) }
const best = (p, stop) => { let cur = [[p.start, p.hole]]; const seen = new Uint8Array(N * N); for (let k = 1; k <= 24 && cur.length; k++) { const next = []; for (const [at, worm] of cur) for (const to of near[at]) { if (p.tree[to] || to === worm) continue; if (to === p.exit) return k; const q = crawl(stop, worm, to); if (q === to || seen[to * N + q]) continue; seen[to * N + q] = 1; next.push([to, q]) } cur = next } return 99 }
/** Fewest steps with holds in one place at most. */
const single = (p, stop) => { let cur = [[p.start, p.hole, N]]; const seen = new Set(); for (let k = 1; k <= 24 && cur.length; k++) { const next = []; for (const [at, worm, held] of cur) for (const to of near[at]) { if (p.tree[to] || to === worm) continue; if (to === p.exit) return k; const q = crawl(stop, worm, to); if (q === to) continue; let l = held; if (q === worm) { if (l === N) l = q; else if (l !== q) continue } const key = (to * N + q) * (N + 1) + l; if (seen.has(key)) continue; seen.add(key); next.push([to, q, l]) } cur = next } return 99 }
/** Every best way, up to a limit. */
const all = (p, stop, len) => { const out = []; const dead = new Set(); const rec = (at, worm, way, worms) => { if (out.length >= 60) return true; const left = len - way.length; if (dist(at, p.exit) > left) return false; const key = (at * N + worm) * 30 + left; if (dead.has(key)) return false; let any = false; for (const to of near[at]) { if (p.tree[to] || to === worm) continue; if (to === p.exit) { if (left === 1) { out.push({ way: [...way, to], worms }); any = true } continue } if (left <= 1) continue; const q = crawl(stop, worm, to); if (q === to) continue; if (rec(to, q, [...way, to], [...worms, q])) any = true } if (!any) dead.add(key); return any }; rec(p.start, p.hole, [], []); return out }
const holdsOf = (p, { worms }) => { const l = []; let was = p.hole; for (const q of worms) { if (q === was) { if (l.at(-1)?.[0] === q) l.at(-1)[1]++; else l.push([q, 1]) } was = q } return l }
const shuffles = (p, { way }) => { const a = [p.start, ...way]; let n = 0; for (let i = 2; i < a.length; i++) if (a[i] === a[i - 2] && a[i] !== a[i - 1]) n++; return n }
const waits = (p, { way }) => [p.start, ...way].filter((c, i, l) => c === l[i - 1]).length
const quiet = (p, q) => !shuffles(p, q) && waits(p, q) <= 2
const player = (p, stop, H, goal) => { let at = p.start, worm = p.hole; const been = new Map([[at * N + worm, 1]])
  for (let k = 1; k <= goal; k++) { let list = []
    for (const to of near[at]) { if (p.tree[to] || to === worm) continue; if (to === p.exit) return k; const q = crawl(stop, worm, to); if (q === to) continue
      let cur = [[to, q]], score = 1000; const seen = new Set([to * N + q]); for (let d = 1; d < H; d++) { const next = []; for (const [a, b] of cur) for (const t of near[a]) { if (p.tree[t] || t === b) continue; if (t === p.exit) { score = Math.min(score, d - 100); continue } const z = crawl(stop, b, t); if (z === t || seen.has(t * N + z)) continue; seen.add(t * N + z); next.push([t, z]) } cur = next } if (score > 900) { if (!cur.length) score = 500; else score = Math.min(...cur.map(([a]) => dist(a, p.exit))) } list.push([score + (been.get(to * N + q) ?? 0) * 2.5, rnd(), to, q]) }
    if (!list.length) return 99; list.sort((a, b) => a[0] - b[0] || a[1] - b[1]); [, , at, worm] = list[0]; const key = at * N + worm; been.set(key, (been.get(key) ?? 0) + 1) } return 99 }
const need = (p, stop, goal) => { for (let H = 1; H <= 8; H++) { let ok = 0; for (let q = 0; q < 12; q++) if (player(p, stop, H, goal) <= goal) ok++; if (ok >= 6) return H } return 9 }
const edge = [...Array(N).keys()].filter((i) => !X(i) || !Y(i) || X(i) === w - 1 || Y(i) === h - 1)
const why = {}
const no = (s) => { why[s] = (why[s] ?? 0) + 1 }
while (Date.now() - t0 < ms) {
  tried++
  const start = edge[int(edge.length)], exit = edge[int(edge.length)]; if (dist(start, exit) < w - 1) continue
  const hole = int(N); if (hole === start || hole === exit || dist(start, hole) < 4) continue
  const rest = [...Array(N).keys()].filter((c) => c !== start && c !== exit && c !== hole), tree = new Uint8Array(N)
  for (let k = 0; k < T; k++) tree[rest.splice(int(rest.length), 1)[0]] = 1
  const p = { tree, start, exit, hole }
  const zero = best(p, tree); if (zero > 18 || zero < dist(start, exit) + 2) { no('zero'); continue }
  const f = []; const stops = [tree]; const v = []; let ok = true, now = zero
  for (let k = 0; k < 5 && ok; k++) { const spots = []; for (const c of rest) { if (f.includes(c)) continue; const t = stops[k].slice(); t[c] = 1; const b = best(p, t); if (b < now || (b === now && (k < 2 || k === 4))) spots.push([c, b]) }
    const down = spots.filter((q) => q[1] < now && q[1] >= now - 4 && q[1] > dist(start, exit)); const pick = k >= 2 && k < 4 ? down[int(down.length)] : (rnd() < 0.5 && down[int(down.length)]) || spots[int(spots.length)]
    if (!pick) { ok = false; break } const t = stops[k].slice(); t[pick[0]] = 1; stops.push(t); f.push(pick[0]); now = pick[1]; if (k) v.push(now) }
  if (!ok) { no('friends'); continue }
  if (v[0] < dist(start, exit) + 2 || v[0] > 15) { no('short'); continue }
  // How is it done with three, four, five?
  const ways = [2, 3, 4, 5].map((n, i) => all(p, stops[n], v[i]))
  if (ways.some((l) => l.some((q) => q.way[0] === p.start))) { no('waits first'); continue }
  const calm = ways.map((l) => l.filter((q) => quiet(p, q)).length / l.length); if (calm[0] < 0.5 || calm[1] === 0 || calm[2] < 0.5 || calm[3] === 0) { no('shuffle'); continue }
  const H = ways.map((l) => l.map((q) => holdsOf(p, q)))
  const long = H.map((l) => l.map((q) => q.filter(([, n]) => n >= 2)))
  const goal2 = v[0] + 3, one = single(p, stops[2])
  const far = ([c]) => dist(c, start) >= 3 && X(c) && Y(c) && X(c) < w - 1 && Y(c) < h - 1
  if (kind === 1) { if (one > v[0] || H[0].some((l) => { const m = l.slice().sort((a, b) => b[1] - a[1])[0]; return !m || !far(m) || m[1] < 3 })) { no('kind'); continue } }
  else if (one <= goal2 || H[0].some((l) => l.length < 2)) { no('kind'); continue }
  // With more people it is held somewhere else.
  const main = (l) => new Set(l.map((q) => q.slice().sort((a, b) => b[1] - a[1])[0]?.[0]))
  const [m3, m4, m5] = [main(H[0]), main(H[1]), main(H[2])]
  if ([...m5].some((c) => m3.has(c))) { no('same'); continue }
  const goal1 = goal2 + 4, goal3 = Math.min(v[1] - 1, v[2] + 1); if (goal3 >= v[0]) continue
  const two = need(p, stops[2], goal2); if (kind === 1 ? two < 2 || two > 3 : two < 3 || two > 4) { no('two ' + two); continue }
  const five = need(p, stops[4], goal3); if (five < 2 || five > (kind === 1 ? 4 : 6)) { no('five ' + five); continue }
  good.push({ p, f, v: [zero, ...v], need: [need(p, stops[2], goal1), two, five], goals: [goal1, goal2, goal3], one, ways: ways.map((l) => l.length), H, first: ways.map((l) => l.find((q) => quiet(p, q))), score: calm[0] * 2 + calm[2] * 2 + calm[1] + (kind === 2 ? H[0][0].length * 1.5 : 0) + ([...m4].some((c) => m3.has(c)) ? 0 : 2) + (long[0][0]?.length ?? 0) - Math.log2(ways[0].length) * 0.3 - (f.filter((c) => near[c].includes(exit)).length) * 0.5 })
}
good.sort((a, b) => b.score - a.score)
console.log(`${w}x${h} T${T} kind ${kind} seed ${seed0}: tried ${tried}, good ${good.length}`, JSON.stringify(why))
const xy = (i) => [X(i), Y(i)], K = (a, b) => (b === a ? '.' : b === a + 1 ? 'R' : b === a - 1 ? 'L' : b === a + w ? 'D' : 'U')
for (const g of good.slice(0, 3)) { const { p, f } = g
  console.log(`none/3/4/5/6: ${g.v.join(' ')} goals ${g.goals.join(' ')} ahead ${g.need.join('/')} one hold ${g.one} ways ${g.ways.join(' ')} score ${g.score.toFixed(1)}`)
  for (let y = 0; y < h; y++) console.log('  ' + Array.from({ length: w }, (_, x) => { const i = id(x, y), n = f.indexOf(i); return i === p.start ? 'S' : i === p.exit ? 'E' : i === p.hole ? 'W' : p.tree[i] ? '#' : n >= 0 ? 'tabwr'[n] : '.' }).join(' '))
  g.first.forEach((q, i) => console.log(`  ${i + 3}: ${[p.start, ...q.way].slice(1).map((c, k) => K([p.start, ...q.way][k], c)).join('')} holds ${holdsOf(p, q).map(([c, n]) => xy(c) + 'x' + n).join(' ')}`))
  console.log('  ' + JSON.stringify({ start: xy(p.start), exit: xy(p.exit), hole: xy(p.hole), trees: [...p.tree.keys()].filter((i) => p.tree[i]).map(xy), friends: f.map(xy) })) }
