// The airship, third try: not in which order, but which four of eight. Every big marble makes one kind of work half as long.
let r = 4711; const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647)
const seqs = (a, k) => (k ? a.flatMap((x) => seqs(a.filter((q) => q !== x), k - 1).map((p) => [x, ...p])) : [[]])
const M = 8, K = 4, KINDS = 4, ALL = seqs([...Array(M).keys()], K)
for (const [name, cut, lo, hi] of [['half', 0.5, 14, 36], ['a third', 0.35, 14, 36], ['a third, more alike', 0.35, 20, 32]]) {
  let quick = 0, step = 0, worst = 0, hours = 0, same = 0, sets = {}, n = 60
  for (let k = 0; k < n; k++) {
    // Two kinds of work at every place, and what it brings.
    const place = Array.from({ length: M }, (_, i) => { const a = Math.floor(rnd() * KINDS), b = (a + 1 + Math.floor(rnd() * (KINDS - 1))) % KINDS; let g = i % KINDS; if (g === a) g = (g + 1) % KINDS; return { a, b, ha: lo / 2 + rnd() * (hi - lo) / 2, hb: lo / 2 + rnd() * (hi - lo) / 2, g } })
    const add = (q, got) => place[q].ha * (got.has(place[q].a) ? cut : 1) + place[q].hb * (got.has(place[q].b) ? cut : 1) + 3
    const time = (o) => { const got = new Set(); let t = 0; for (const q of o) t += add(q, got), got.add(place[q].g); return t + [0, 1, 2, 3].reduce((x, kind) => x + 9 * (got.has(kind) ? cut : 1), 0) }
    let b = Infinity, w = 0, bo; for (const o of ALL) { const t = time(o); if (t < b) b = t, bo = o; if (t > w) w = t }
    const four = [...Array(M).keys()].sort((x, y) => place[x].ha + place[x].hb - place[y].ha - place[y].hb).slice(0, K)
    const g = []; const got = new Set(); while (g.length < K) { const q = [...Array(M).keys()].filter((x) => !g.includes(x)).sort((x, y) => add(x, got) - add(y, got))[0]; g.push(q); got.add(place[q].g) }
    quick += time(four) / b; step += time(g) / b; worst += w / b; hours += b; if (four.every((q) => bo.includes(q))) same++
  }
  console.log(`${name}: best ${(hours / n).toFixed(0)} h; the four shortest ${(quick / n).toFixed(2)}, always the shortest next ${(step / n).toFixed(2)}, worst ${(worst / n).toFixed(2)}; the four shortest are the right four in ${Math.round(same / n * 100)} %`)
}
