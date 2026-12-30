// Searches the reactor on Mount Nibble: two stars for the first five, the third one with Cider, and never what somebody gets who sends one after the other to the best door.
// Run from the project folder: node docs/spec/assets/sim/kapitel3/reactor_late.mjs [seed] [seconds]
import { runnerImport } from 'vite'
import { random } from './random.mjs'
const { module: P } = await runnerImport('./src/grid/puzzles.ts')
const rnd = random(Number(process.argv[2] ?? 1)), pick = (l) => l[Math.floor(rnd() * l.length)], until = Date.now() + Number(process.argv[3] ?? 40) * 1000
const FIVE = ['claude', 'airis', 'herring', 'barrel', 'vincent'], SIX = [...FIVE, 'cider'], KINDS = ['fights', 'talk', 'guards', 'terrain', 'errands']
const sum = (p, crew, at) => P.doorLoot(p, crew, at).reduce((a, b) => a + b, 0)
/** Opens the door that is worth most with whoever is left, and so on. */
function greedy(p, crew) {
  const at = crew.map(() => -1)
  for (;;) {
    let best = null
    p.doors.forEach((_, d) => {
      if (at.includes(d)) return
      const free = crew.map((_, i) => i).filter((i) => at[i] < 0)
      for (let m = 1; m < 1 << free.length; m++) {
        const next = [...at]; free.forEach((i, k) => { if ((m >> k) & 1) next[i] = d })
        const v = sum(p, crew, next), n = free.filter((_, k) => (m >> k) & 1).length
        if (v > sum(p, crew, at) && (!best || v > best.v || (v === best.v && n < best.n))) best = { v, n, next }
      }
    })
    if (!best) return sum(p, crew, at)
    best.next.forEach((d, i) => (at[i] = d))
  }
}
const all = (p, crew) => { const out = []; const at = crew.map(() => -1); const go = (i) => { if (i === crew.length) return void out.push(sum(p, crew, at)); for (let d = -1; d < p.doors.length; d++) { at[i] = d; go(i + 1) } }; go(0); return out }
let found = 0
while (Date.now() < until && found < 12) {
  const doors = Array.from({ length: 5 }, () => { const n = pick([1, 2, 2, 3, 3]); const rule = pick([undefined, undefined, 'left', 'alone']); return { asks: Array.from({ length: n }, () => pick(KINDS)).sort(), loot: n * 2 + Math.floor(rnd() * 4), ...(rule && !(rule === 'alone' && n > 2) && { rule }) } })
  if (doors[0].rule === 'left' || new Set(doors.map((d) => d.asks.join())).size < 5) continue
  // Whoever is alone has to be able to do it.
  if (doors.some((d) => d.rule === 'alone' && !SIX.some((id) => { const k = [...P.SYMBOLS[id]]; return d.asks.every((a) => k.includes(a) && k.splice(k.indexOf(a), 1)) }))) continue
  const p = { type: 'reactor', doors, goals: [0, 0, 0] }, a = all(p, FIVE), five = Math.max(...a)
  if (five < 18) continue
  const b = all(p, SIX), six = Math.max(...b)
  if (six - five < 5) continue
  const goal = six, two = five - 2, g5 = greedy(p, FIVE), g6 = greedy(p, SIX)
  if (g5 >= two || g6 >= goal - 2) continue
  const share = (l, v) => l.filter((x) => x >= v).length
  if (share(b, goal) > 6 || share(a, two) < 3) continue
  found++
  console.log(JSON.stringify({ five, six, g5, g6, ways6: share(b, goal), ways5: share(a, two), doors }))
}
console.log('found', found)
