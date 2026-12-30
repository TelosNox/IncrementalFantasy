// How the test player gets along on the far shore: when the reunion and the end come, what every run brings, and which ways are used.
// Run from the project folder: node docs/spec/assets/sim/kapitel3/pace.mjs [chapter] [lines] [slow]
import { runnerImport } from 'vite'
globalThis.localStorage ??= { getItem: () => null, setItem() {} }
const { module: B } = await runnerImport('./src/grid/bot.ts')
const chapter = Number(process.argv[2] ?? 3), slow = process.argv[4] === "slow"
const t0 = Date.now(), log = B.runBot({ chapter, ...(slow && { slow: 1.5, sloppy: true }) })
const min = (s) => (s === null ? '-' : (s / 60).toFixed(1))
console.log('reunion', min(log.reunion), 'end', min(log.end), 'runs', log.runs.length, 'ms', Date.now() - t0)
console.log('stars', JSON.stringify(log.g.stars), 'reunions', log.g.reunions, 'hours', log.g.hours ?? '')
if (process.argv[3]) console.log(log.lines.slice(0, Number(process.argv[3])).join('\n'))
