// What a sword has to do, and which marbles win then. Run: node docs/spec/assets/sim/kapitel2/forge_demands.mjs
// F Fire, S Spark, O Opener, E Echo, D Double, L Finale, T Twin. 'balance' with 'both4' is Pick & Mix.
const orders = (n, set) => { const out = []; const go = (o) => { if (o.length) out.push(o); if (o.length < n) for (const m of set) if (!o.includes(m)) go([...o, m]) }; go([]); return out }
const pairs = (o) => o.slice(1).map((c, i) => o[i] + c), three = (o) => o.slice(2).map((c, i) => o[i] + o[i + 1] + c)
const set2 = (o) => o.flatMap((c, i) => o.slice(i + 1).map((d) => [c, d].sort().join('+')))
const TW = { both3: 3, both4: 4, both5: 5, both6: 6, linked: 0, flat7: 0, after2: 0, after3: 0, mirror: 0 }
export const steps = (o, n, tw) => { const m = o.length, v = Array(n).fill(0), extra = Array(n).fill(0); let mult = 1, last = 0, tm = 1
  for (let i = 0; i < m; i++) { const id = o[i]; if (id === 'D') { mult *= 2; continue }
    if (id === 'T' && tw === 'mirror') { tm = mult; mult = 1; continue }
    const b = id === 'F' ? 5 : id === 'S' ? 3 * i : id === 'O' ? (i ? 0 : 6) : id === 'E' ? last : id === 'L' ? (i === n - 1 ? 9 : 0) : tw.startsWith('both') ? TW[tw] : tw === 'flat7' ? 7 : tw === 'linked' ? 4 : (tw === 'after2' ? 2 : 3) * (m - 1 - i)
    const x = b * mult; mult = 1; if (x) last = x; v[i] = x; if (id === 'T' && tw.startsWith('both') && n - 1 - i !== i) extra[n - 1 - i] = x }
  const t = o.indexOf('T'); if (tw === 'mirror' && t >= 0) v[t] = v[n - 1 - t] * tm
  return v.map((x, i) => x + extra[i]) }
const S = (a) => a.reduce((p, q) => p + q, 0)
export const DEMAND = {
  most: (v) => S(v),
  balance: (v) => { const h = v.length >> 1; return 2 * Math.min(S(v.slice(0, h)), S(v.slice(-h))) + (v.length % 2 ? v[h] : 0) },
  half: (v) => { const h = v.length >> 1, a = S(v.slice(0, h)), b = S(v.slice(-h)); return S(v) - Math.abs(a - b) / 2 },
  rising: (v) => { let top = 0, s = 0; for (const x of v) if (x > top) { s += x; top = x } return s },
  different: (v) => S([...new Set(v)]),
  smallest: (v, o) => (o.length < v.length ? 0 : v.length * Math.min(...v.filter((_, i) => o[i] !== 'D'))),
}
const share = (l, f) => { const c = {}; for (const o of l) for (const x of new Set(f(o))) c[x] = (c[x] ?? 0) + 1; const e = Object.entries(c).sort((a, b) => b[1] - a[1])[0] ?? ['-', 0]; return [e[0], e[1] / l.length] }
const pc = ([k, x]) => `${k} ${Math.round(100 * x)}%`
export const look = (d, tw, n, max = 16) => { const r = orders(n, [...'FSOEDLT']).map((o) => [DEMAND[d](steps(o, n, tw), o), o]).sort((a, b) => b[0] - a[0]), old = r.filter(([, o]) => !o.includes('T')), alone = [2, 3].map((k) => r.find(([, o]) => o.length === k)[0]), olds = old.filter(([v]) => v === old[0][0]).map(([, o]) => o)
  let best = null; for (const goal of new Set(r.filter(([v]) => v > old[0][0]).map(([v]) => v))) { const t = r.filter(([v]) => v >= goal).map(([, o]) => o); if (t.length < 5 || t.length > max) continue
    const p = share(t, pairs), q = share(t, three), need = [...'FSOEDL'].filter((c) => t.every((o) => o.includes(c))).join(''), swap = t.filter((o) => olds.some((q) => q.length === o.length && o.filter((c, i) => c !== q[i]).length === 1)).length
    const s = p[1] + 0.5 * q[1] + 0.15 * need.length + 0.8 * alone[1] / goal + 0.2 * swap / t.length; if (!best || s < best.s) best = { s, goal, t, p, q, need, swap } }
  return { d, tw, n, r, old, alone, best } }
export const line = ({ d, tw, n, r, old, alone, best: b }) => { const g2 = old[7][0], two = old.filter(([v]) => v >= g2).map(([, o]) => o); return b ? `${b.s.toFixed(2)} ${d} ${n} ${tw} | goal ${b.goal} n ${b.t.length} pair ${pc(b.p)} three ${pc(b.q)} always ${b.need || '-'} swap ${b.swap} alone ${alone.map((x) => Math.round(100 * x / b.goal) + '%').join(' ')} | first ${g2}+: ${two.length} pair ${pc(share(two, pairs))} always ${[...'FSOEDL'].filter((c) => two.every((o) => o.includes(c))).join('') || '-'} ${old.slice(0, 6).map(([v, o]) => v + ' ' + o.join('')).join(', ')} | ${r.slice(0, 10).map(([v, o]) => v + ' ' + o.join('')).join(', ')}` : `---- ${d} ${n} ${tw} old ${old.slice(0, 3).map(([v, o]) => v + ' ' + o.join('')).join(', ')} top ${r.slice(0, 3).map(([v, o]) => v + ' ' + o.join('')).join(', ')}` }
if (process.argv[1].endsWith('forge_demands.mjs')) { const out = []; for (const d of Object.keys(DEMAND)) for (const tw of Object.keys(TW)) out.push(look(d, tw, 5)); out.sort((a, b) => (a.best?.s ?? 9) - (b.best?.s ?? 9)); for (const x of out.slice(0, 26)) console.log(line(x)) }
