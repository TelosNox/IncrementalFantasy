// Barrel falls asleep after two sentences without applause, then everybody forgets. Wi-Fi: one sentence counts double. Red Herring barks at one place.
const texts = { life: [3, 5, 2, 4, 12, 6, 11, 9, 7, 10], mess: [2, 4, 12, 7, 5, 11, 8, 9, 1, 6] }
const value = (v, n, dbl, bark, on) => { let bar = 0, dull = 0, sum = 0; v.forEach((x, i) => { if (n > 5 && bark === i) bar = 0; if (on(i, x, bar)) { if (x > bar) { bar = x; dull = 0; sum += x * (n > 4 && dbl === i ? 2 : 1); return } } dull++; if (n > 3 && dull >= 2) bar = 0 }); return sum }
export function study(v, dbl, bark) {
  const out = []
  for (const n of [3, 4, 5, 6]) {
    let best = [-1, 0], all = []; for (let m = 0; m < 1 << v.length; m++) { const s = value(v, n, dbl, bark, (i) => m >> i & 1); all.push(s); if (s > best[0]) best = [s, m] }
    // Takes everything that is bigger, from some sentence on; or never jumps by more than so much.
    let naive = 0; for (let from = 0; from < v.length; from++) naive = Math.max(naive, value(v, n, dbl, bark, (i, x, bar) => i >= from && x > bar)); let careful = 0; for (let jump = 2; jump < 8; jump++) careful = Math.max(careful, value(v, n, dbl, bark, (i, x, bar) => x > bar && x <= bar + jump))
    out.push({ n, best: best[0], pick: v.map((x, i) => (best[1] >> i & 1 ? x : '-')).join(' '), naive, careful, mask: best[1] })
  }
  // What the last answer is still worth with one more person.
  out.forEach((o, k) => { o.old = k ? value(v, o.n, dbl, bark, (i) => out[k - 1].mask >> i & 1) : 0 }); return out
}

for (const [name, d, b, g] of [['life', 6, 2, [24, 32, 45]], ['mess', 7, 8, [28, 40, 48]]]) for (const n of [3, 4, 5, 6]) { const c = [0, 0, 0, 0], v = texts[name]; for (let m = 0; m < 1024; m++) c[g.filter((q) => value(v, n, d, b, (i) => m >> i & 1) >= q).length]++; const s = study(v, d, b)[n - 3]; console.log(name, n, 'best', s.best, 'of 1024 choices with 0/1/2/3 stars:', c.join(' '), '| everything bigger:', s.naive, 'careful', s.careful) }
