// The attic, second draft: every find counts one, three stars are all of them, and only one friend helps on every floor.
// Looks for floors where nobody gets them all by walking around, but somebody who leaves no dead end behind does.
// barrel holds a tile that can be crossed twice. vincent has a passage. throw: from one tile Claude can be thrown over one square, in any direction. smash: one of the # is cleared away, whichever Claude walks into first.
// Run from the project folder: node docs/spec/assets/sim/kapitel3/attic_finds.mjs barrel|vincent|throw|smash [seed] [seconds] [width] [height] [finds], or: rate barrel|vincent row/row/… x,y[;x,y]
import { random } from './random.mjs'
const args = process.argv.slice(2), rating = args[0] === 'rate' && args.shift(), who = args[0]
const [seed, secs, W0, H0, K] = [1, 30, 5, 4, 9].map((d, i) => (rating ? d : Number(args[i + 1] ?? d)))
const rnd = random(seed), pick = (l) => l[Math.floor(rnd() * l.length)], bit = (i) => 1 << i, size = (s) => { let n = 0; for (; s; s &= s - 1) n++; return n }
const list = (s) => { const out = []; for (; s; s &= s - 1) out.push(31 - Math.clz32(s & -s)); return out }
/** rows: @ is where Claude starts, * a find, . a bare tile, a blank a hole. */
function floor(rows, at) {
  const w = rows[0].length, all = [...rows.join('')], solid = all.reduce((s, c, i) => (c === ' ' ? s : s | bit(i)), 0)
  const next = all.map((_, i) => [[1, 0], [-1, 0], [0, 1], [0, -1]].reduce((s, [a, b]) => { const x = (i % w) + a, y = Math.floor(i / w) + b; return x >= 0 && y >= 0 && x < w && y < rows.length ? s | bit(y * w + x) : s }, 0) & solid)
  const far = [[2, 0], [-2, 0], [0, 2], [0, -2]].reduce((s, [a, b]) => { const x = (at[0] % w) + a, y = Math.floor(at[0] / w) + b, i = y * w + x; return x >= 0 && y >= 0 && x < w && y < rows.length && solid & bit(i) ? s | bit(i) : s }, 0)
  const blocks = all.reduce((s, c, i) => (c === '#' ? s | bit(i) : s), 0)
  return { next, far, blocks, start: all.indexOf('@'), finds: all.reduce((s, c, i) => (c === '*' ? s | bit(i) : s), 0), solid, at }
}
/** left: tiles that are still there, him included. */
const begin = (f) => ({ here: f.start, left: f.solid, got: 0, held: false, smashed: false })
function around(f, s, help, i = s.here) {
  let n = f.next[i]
  if (help && who === 'vincent' && f.at.includes(i)) n |= bit(f.at[0]) | bit(f.at[1])
  if (help && who === 'throw' && i === f.at[0]) n |= f.far
  if (!help || s.smashed) n &= ~f.blocks
  return n & s.left & ~bit(i)
}
const step = (f, s, help, to) => { const holds = help && who === 'barrel' && s.here === f.at[0] && !s.held; return { here: to, left: holds ? s.left : s.left & ~bit(s.here), got: s.got | (bit(to) & f.finds), held: s.held || holds, smashed: s.smashed || !!(f.blocks & bit(to)) } }
function reach(f, s, help) { let seen = bit(s.here); for (let edge = seen; edge; ) { let more = 0; for (const i of list(edge)) more |= around(f, s, help, i); edge = more & ~seen; seen |= edge } return seen }
function best(f, help) {
  const all = size(f.finds), seen = new Set()
  let top = 0
  const go = (s) => {
    const n = size(s.got)
    if (n > top) top = n
    if (top === all || n + size(reach(f, s, help) & f.finds & ~s.got) <= top) return
    const key = `${s.here} ${s.left} ${s.held} ${s.smashed}`
    if (seen.has(key)) return
    seen.add(key)
    for (const to of list(around(f, s, help))) go(step(f, s, help, to))
  }
  go(begin(f))
  return top
}
/** How many ways get so many finds. Every way ends with the last one. */
function ways(f, help, goal, most = 400) {
  let n = 0
  const go = (s) => {
    if (n >= most) return
    if (size(s.got) >= goal) { n++; return }
    if (size(s.got) + size(reach(f, s, help) & f.finds & ~s.got) < goal) return
    for (const to of list(around(f, s, help))) go(step(f, s, help, to))
  }
  go(begin(f))
  return n
}
/** Every way that finds everything, step by step. */
function paths(f, goal, most = 60) {
  const out = []
  const go = (s, way) => {
    if (out.length >= most) return
    if (size(s.got) >= goal) { out.push(way); return }
    if (size(s.got) + size(reach(f, s, true) & f.finds & ~s.got) < goal) return
    for (const to of list(around(f, s, true))) go(step(f, s, true, to), [...way, to])
  }
  go(begin(f), [f.start])
  return out
}
/** What the helper gives away. The help has to come in the middle of every way, and there have to be other places or directions that look just as good. */
function secret(f, goal) {
  const all = paths(f, goal), before = (way, k) => way.slice(0, k + 1).filter((i) => f.finds & bit(i)).length
  const at = all.map((way) => way.findIndex((i, k) => (who === 'throw' ? k > 0 && way[k - 1] === f.at[0] && f.far & bit(i) && !(f.next[f.at[0]] & bit(i)) : f.blocks & bit(i))))
  if (at.some((k) => k < 0)) return null
  const mid = at.map((k, n) => before(all[n], k - 1)), used = new Set(at.map((k, n) => all[n][k]))
  return { early: Math.min(...mid), late: Math.min(...mid.map((n) => goal - n)), spots: size(who === 'throw' ? f.far : f.blocks), used: used.size, ways: all.map((w) => w.join(' ')) }
}
/** Finds that can only be the end of the way: at most one way in. */
const ends = (f, s, help) => list(f.finds & ~s.got).filter((i) => size((around(f, s, help, i) & ~(i === f.at[0] ? f.far : 0) | (f.next[i] & bit(s.here)) | (help && who === 'throw' && f.far & bit(i) ? bit(f.at[0]) & s.left : 0)) & s.left) <= 1 && !(help && who === 'barrel' && !s.held && f.next[i] & bit(f.at[0]))).length
/** blind: anywhere. near: to the nearest find. careful: leaves nothing behind that cannot be reached any more, and at most one dead end. */
function player(f, help, kind) {
  let s = begin(f)
  for (;;) {
    const to = list(around(f, s, help))
    if (!to.length || s.got === f.finds) return size(s.got)
    const all = to.map((i) => step(f, s, help, i))
    if (kind === 'blind') { s = pick(all); continue }
    if (kind === 'near') {
      const far = all.map((n) => { let seen = bit(n.here), d = 0; for (let edge = seen; edge; d++) { if (edge & f.finds & ~s.got) return d; let more = 0; for (const i of list(edge)) more |= around(f, n, help, i); edge = more & ~seen; seen |= edge } return 99 })
      s = pick(all.filter((_, i) => far[i] === Math.min(...far))); continue
    }
    const worth = all.map((n) => 10 * size(n.got | (reach(f, n, help) & f.finds)) - 10 * Math.max(0, ends(f, n, help) - 1))
    s = pick(all.filter((_, i) => worth[i] === Math.max(...worth)))
  }
}
const rate = (f, help, kind, goal, n = 200) => Math.round((100 * Array.from({ length: n }, () => player(f, help, kind)).filter((x) => x >= goal).length) / n)
const describe = (f, two) => { const all = size(f.finds); return { first: ['blind', 'near', 'careful'].map((k) => rate(f, false, k, two)), later: ['blind', 'near', 'careful'].map((k) => rate(f, true, k, all)), ways: ways(f, true, all) } }
if (rating) {
  const rows = args[1].split('/').map((r) => r.replaceAll('_', ' ')), w = rows[0].length, at = args[2].split(';').map((xy) => { const [x, y] = xy.split(',').map(Number); return y * w + x }), f = floor(rows, at)
  const alone = best(f, false); console.log('alone', alone, 'with help', best(f, true), 'of', size(f.finds), JSON.stringify(describe(f, alone - 1)))
} else {
  const until = Date.now() + secs * 1000, why = {}, no = (t) => (why[t] = (why[t] ?? 0) + 1)
  let tried = 0
  while (Date.now() < until) {
    tried++
    const cells = Array.from({ length: W0 * H0 }, () => (rnd() < 0.27 ? ' ' : '.')), open = cells.flatMap((c, i) => (c === '.' ? [i] : []))
    if (open.length < K + 4) continue
    for (let i = open.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [open[i], open[j]] = [open[j], open[i]] }
    cells[open[0]] = '@'; for (let i = 1; i <= K; i++) cells[open[i]] = '*'
    const bare = open.slice(K + 1), at = who === 'barrel' || who === 'throw' ? [pick(bare)] : [bare[0], bare[1]]
    if (who === 'smash') { if (bare.length < 5) continue; for (const i of bare.slice(0, 3)) cells[i] = '#' }
    const rows = Array.from({ length: H0 }, (_, y) => cells.slice(y * W0, (y + 1) * W0).join('')), f = floor(rows, at)
    if (size(reach(f, begin(f), true)) < open.length || size(f.next[f.start]) < 2) { no('apart'); continue }
    if (who === 'vincent' && f.next[at[0]] & bit(at[1])) continue
    // It has to be seen what the friend is good for: Barrel in front of a dead end with a find in it, and the passage into a chamber that is cut off.
    if (who === 'barrel' && !list(f.finds).some((i) => f.next[i] === bit(at[0]))) { no('not clear'); continue }
    if (who === 'vincent') {
      const open = reach(f, begin(f), false), cut = f.solid & ~open, inside = list(at.reduce((n, i) => n | bit(i), 0) & cut).length
      if (inside !== 1 || size(cut) < 3 || size(cut & f.finds) < 2 || size(cut & f.finds) > 3) { no('not clear'); continue }
    }
    // Nothing is cut off, so nobody sees at once what the help is for.
    if ((who === 'throw' || who === 'smash') && size(reach(f, begin(f), false) & f.finds) < K) { no('cut off'); continue }
    if (who === 'throw' && size(f.far) < 3) { no('few directions'); continue }
    if (best(f, true) < K) { no('not all'); continue }
    const alone = best(f, false)
    if (alone === K) { no('no need'); continue }
    if (alone < K - 3) { no('too much missing'); continue }
    const hidden = who === 'throw' || who === 'smash' ? secret(f, K) : null
    if ((who === 'throw' || who === 'smash') && (!hidden || hidden.early < 3 || hidden.late < 3)) { no('gives it away'); continue }
    const d = { ...describe(f, alone - 1), ...hidden }
    if (d.later[0] > 6 || d.later[1] > 30 || d.first[0] > 25) { no('easy'); continue }
    if (d.later[2] < 40) { no('has to try'); continue }
    console.log(JSON.stringify({ rows, at: at.map((i) => [i % W0, Math.floor(i / W0)]), alone, all: K, ...d }))
  }
  console.log(tried, 'floors', why)
}
