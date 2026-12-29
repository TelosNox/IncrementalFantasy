// How far ahead does somebody have to think? A player who looks H steps ahead and otherwise walks towards the exit.
const [seed0, ms, w, h, T, mode] = process.argv.slice(2).map(Number); let r = seed0
const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647), int = (n) => Math.floor(rnd() * n), t0 = Date.now(), good = []; let tried = 0
const mk = (w, h) => {
  const id = (x, y) => y * w + x, X = (i) => i % w, Y = (i) => (i / w) | 0, dist = (a, b) => Math.abs(X(a) - X(b)) + Math.abs(Y(a) - Y(b))
  const near = Array.from({ length: w * h }, (_, i) => { const o = [i], x = X(i), y = Y(i); if (x) o.push(i - 1); if (x < w - 1) o.push(i + 1); if (y) o.push(i - w); if (y < h - 1) o.push(i + w); return o })
  const crawl = (stop, worm, to) => { let x = X(worm), y = Y(worm); for (let k = 0; k < 2 && id(x, y) !== to; k++) { const dx = Math.sign(X(to) - x), dy = Math.sign(Y(to) - y); if (dx && !stop[id(x + dx, y)]) x += dx; else if (dy && !stop[id(x, y + dy)]) y += dy; else break } return id(x, y) }
  const best = (p, n) => { let cur = [[p.start, p.hole]]; const seen = new Uint8Array((w * h) ** 2); for (let k = 1; k <= 26 && cur.length; k++) { const next = []; for (const [at, worm] of cur) for (const to of near[at]) { if (p.tree[to] || to === worm) continue; if (to === p.exit) return k; const q = crawl(p.stop[n], worm, to); if (q === to || seen[to * w * h + q]) continue; seen[to * w * h + q] = 1; next.push([to, q]) } cur = next } return 99 }
  // Steps needed from there if it is within reach of the look ahead, else how far it still is.
  const player = (p, n, H, goal) => { let at = p.start, worm = p.hole; const been = new Map([[at + ',' + worm, 1]])
    for (let k = 1; k <= goal; k++) { let list = []
      for (const to of near[at]) { if (p.tree[to] || to === worm) continue; if (to === p.exit) return k; const q = crawl(p.stop[n], worm, to); if (q === to) continue
        let cur = [[to, q]], score = 1000; const seen = new Set([to + ',' + q]); for (let d = 1; d < H; d++) { const next = []; for (const [a, b] of cur) for (const t of near[a]) { if (p.tree[t] || t === b) continue; if (t === p.exit) { score = Math.min(score, d - 100); continue } const z = crawl(p.stop[n], b, t); if (z === t || seen.has(t + ',' + z)) continue; seen.add(t + ',' + z); next.push([t, z]) } cur = next } if (score > 900) { if (!cur.length) score = 500; else score = Math.min(...cur.map(([a]) => dist(a, p.exit))) } list.push([score + (been.get(to + ',' + q) ?? 0) * 2.5, rnd(), to, q]) }
      if (!list.length) return 99; list.sort((a, b) => a[0] - b[0] || a[1] - b[1]); [, , at, worm] = list[0]; const key = at + ',' + worm; been.set(key, (been.get(key) ?? 0) + 1) } return 99 }
  const need = (p, n, goal) => { for (let H = 1; H <= 9; H++) { let ok = 0; for (let q = 0; q < 12; q++) if (player(p, n, H, goal) <= goal) ok++; if (ok >= 6) return H } return 10 }
  return { id, X, Y, dist, best, need, near }
}
const board = (w, h, d) => { const m = mk(w, h), g = ([x, y]) => m.id(x, y), tree = new Uint8Array(w * h); d.trees.forEach((t) => (tree[g(t)] = 1)); const friends = d.friends.map(g); return { m, p: { tree, start: g(d.start), exit: g(d.exit), hole: g(d.hole), friends, stop: [0, 1, 2, 3, 4, 5].map((n) => { const s = tree.slice(); friends.slice(0, n).forEach((f) => (s[f] = 1)); return s }) } } }
if (mode === 0) {
  const pond = board(7, 5, { start: [0, 3], exit: [6, 4], hole: [5, 3], trees: [[1, 0], [4, 1], [5, 1], [5, 2], [1, 3], [2, 3], [3, 3]], friends: [[6, 3], [0, 2], [5, 4], [4, 3], [3, 4]] })
  const toll = board(8, 6, { start: [0, 4], exit: [7, 2], hole: [5, 3], trees: [[1, 0], [2, 1], [5, 1], [0, 2], [2, 2], [4, 3], [3, 4], [6, 4], [5, 5], [7, 5]], friends: [[1, 3], [5, 0], [1, 4], [6, 2], [2, 4]] })
  for (const [name, b, goals] of [['pond', pond, [18, 13, 9]], ['toll', toll, [22, 17, 10]]]) console.log(name, 'steps to look ahead for 1/2/3 stars with', [2, 3, 4, 5].map((n) => `${n + 1}: ${goals.map((q) => b.m.need(b.p, n, q)).join('/')}`).join('  '))
  process.exit()
}
const m = mk(w, h)
while (Date.now() - t0 < ms) {
  tried++
  const start = m.id(0, int(h)), exit = m.id(w - 1, int(h)), hole = m.id(2 + int(w - 3), int(h)), rest = [...Array(w * h).keys()].filter((c) => c !== start && c !== exit && c !== hole), tree = new Uint8Array(w * h)
  for (let k = 0; k < T; k++) tree[rest.splice(int(rest.length), 1)[0]] = 1
  const p = { tree, start, exit, hole, friends: [], stop: [tree] }, zero = m.best(p, 0); if (zero > 20 || zero < m.dist(start, exit) + 2) continue
  const v = []; let ok = true, now = zero
  for (let k = 0; k < 5 && ok; k++) { const spots = []; for (const c of rest) { if (p.friends.includes(c)) continue; const t = p.stop[k].slice(); t[c] = 1; p.stop[k + 1] = t; const b = m.best(p, k + 1); if (b < now || (b === now && k !== 2 && rnd() < 0.1)) spots.push([c, b]) } const down = spots.filter((q) => q[1] < now && q[1] >= now - 4), pick = down.length ? down[int(down.length)] : spots[int(spots.length)]; if (!pick || (k === 2 && !down.length)) { ok = false; break } const t = p.stop[k].slice(); t[pick[0]] = 1; p.stop[k + 1] = t; p.friends.push(pick[0]); now = pick[1]; if (k) v.push(now) }
  if (!ok || v[0] >= zero || v[1] >= v[0] || v[2] >= v[1]) continue
  // First the cheap questions. Two stars the first time: a little ahead. Three later: still a little ahead, but never far.
  const goal2 = v[0] + 3, goal1 = goal2 + 4, goal3 = Math.min(v[1] - 1, v[2] + 1); if (goal3 >= v[0]) continue
  const two = m.need(p, 2, goal2); if (mode === 1 ? two !== 2 : two !== 3) continue
  const five = m.need(p, 4, goal3); if (five < 2 || five > (mode === 1 ? 3 : 5)) continue
  const H = [m.need(p, 2, goal1), two, five, m.need(p, 5, goal3)]; if (H[3] < (mode === 1 ? 1 : 2)) continue
  good.push({ p, v: [zero, ...v], H, goals: [goal1, goal2, goal3], score: H[2] + H[3] * 1.5 + (zero - v[0]) * 0.3 + Math.min(3, v[0] - m.dist(start, exit)) * 0.5 })
}
good.sort((a, b) => b.score - a.score); console.log(`snake ${w}x${h}: tried ${tried}, good ${good.length}`)
const { X, Y } = m
for (const { p, v, H, goals } of good.slice(0, 4)) { console.log(`none/3/4/5/6: ${v.join(' ')} goals ${goals.join(' ')} look ahead 1*/2* with 3, 3* with 5, 3* with 6: ${H.join(' ')} ` + JSON.stringify({ trees: [...p.tree.keys()].filter((i) => p.tree[i]).map((i) => [X(i), Y(i)]), friends: p.friends.map((i) => [X(i), Y(i)]), start: [X(p.start), Y(p.start)], exit: [X(p.exit), Y(p.exit)], hole: [X(p.hole), Y(p.hole)] })); for (let y = 0; y < h; y++) console.log('  ' + Array.from({ length: w }, (_, x) => { const i = m.id(x, y), f = p.friends.indexOf(i); return i === p.start ? 'S' : i === p.exit ? 'E' : i === p.hole ? 'W' : p.tree[i] ? '#' : f >= 0 ? 'tabwr'[f] : '.' }).join(' ')) }
