// The airship again: a circle in which everything makes the next one much easier. Where do you break it?
let r = 4711; const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647)
const perms = (a) => (a.length ? a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])) : [[]])
for (const [name, work, help, fly] of [['even', [36, 36, 36, 36, 36], 0.4, 0.35], ['uneven', [24, 48, 30, 56, 38], 0.4, 0.35], ['uneven, short flights', [24, 48, 30, 56, 38], 0.4, 0.2]]) {
  let near = 0, chain = 0, worst = 0, hours = 0, firsts = {}, n = 300; const N = 5
  for (let k = 0; k < n; k++) {
    const at = Array.from({ length: N + 1 }, () => [rnd() * 100, rnd() * 60]), d = (a, b) => Math.hypot(at[a][0] - at[b][0], at[a][1] - at[b][1]) * fly
    const time = (o) => o.reduce((t, q, i) => t + (i ? d(o[i - 1], q) : 0) + work[q] * (o.slice(0, i).includes((q + N - 1) % N) ? help : 1), 0) + d(o[N - 1], N)
    const all = perms([...Array(N).keys()]).map((o) => [time(o), o]).sort((a, b) => a[0] - b[0]), b = all[0][0]
    const greedy = Math.min(...[...Array(N).keys()].map((s) => { const o = [s]; while (o.length < N) o.push([...Array(N).keys()].filter((q) => !o.includes(q)).sort((a, c) => d(o.at(-1), a) - d(o.at(-1), c))[0]); return time(o) }))
    const round = Math.min(...[...Array(N).keys()].map((s) => time([...Array(N).keys()].map((i) => (s + i) % N))))
    near += greedy / b; chain += round / b; worst += all.at(-1)[0] / b; hours += b; const f = all[0][1].join(''); firsts[f] = (firsts[f] ?? 0) + 1
  }
  console.log(`${name}: best ${(hours / n).toFixed(0)} h; closest first ${(near / n).toFixed(2)}, simply round the circle ${(chain / n).toFixed(2)}, worst ${(worst / n).toFixed(2)}; ${Object.keys(firsts).length} different best orders, the most frequent in ${Math.round(Math.max(...Object.values(firsts)) / n * 100)} %`)
}
