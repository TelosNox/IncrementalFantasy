<script lang="ts" module>
  // The far shore behind the third map: a beach, a desert with an amusement park on a pole, a canyon, a mountain with snow on it, and a jungle. Nothing in it can be clicked, so nothing in it may look like a way.
  import { noise } from '../journey/draw'
  import { H, W, near } from './City.svelte'

  /** Where the sea begins: a bay in front of every harbour. */
  const shore = (x: number): number => 566 - (x < 130 ? (130 - x) * 0.34 : 0) + Math.sin(x / 61) * 9 - Math.max(0, 40 - Math.abs(x - 448) * 0.55) - (x > 830 ? (x - 830) * 0.1 : 0)
  const SHORE = Array.from({ length: 56 }, (_, i) => `${i * 20} ${shore(i * 20).toFixed(1)}`)
  const RIDGE = (from: number, to: number, foot: number, high: number, k: number) => {
    const n = Math.round((to - from) / 38)
    return `M${from} ${foot}L${Array.from({ length: n + 1 }, (_, i) => `${from + i * 38} ${(foot - high * Math.sin((Math.PI * i) / n) * (0.5 + noise(i, k) * 0.7) * (i % 2 ? 1 : 0.7)).toFixed(0)}`).join('L')}L${to} ${foot}z`
  }
  const inJungle = (x: number, y: number): boolean => ((x - 1000) / 118) ** 2 + ((y - 410) / 128) ** 2 < 1
  const inDesert = (x: number, y: number): boolean => x > 236 && x < 760 && y > 60 && y < 372
  const TREES: { x: number; y: number; s: number; deep: boolean }[] = []
  for (let y = 150, row = 0; y < 560; y += 14, row++) for (let i = 0; i < 46; i++) {
    const x = i * 25 + noise(row, 13) * 22
    if (y > shore(x) - 22 || inDesert(x, y) || (x > 770 && y < 262)) continue
    const deep = inJungle(x, y)
    if (noise(i, row + 200) > (deep ? 0.2 : 0.957)) TREES.push({ x, y: y + noise(i, row + 240) * 8, s: near(y) * (0.8 + noise(i, row + 280) * 0.5), deep })
  }
  const RIPPLES = Array.from({ length: 70 }, (_, i) => ({ x: 256 + noise(i, 401) * 470, y: 92 + noise(i, 402) * 262, w: 18 + noise(i, 403) * 34 }))
  const UMBRELLAS = Array.from({ length: 13 }, (_, i) => ({ x: 22 + noise(i, 411) * 190, y: 506 + noise(i, 412) * 34, c: ['#e8604c', '#ffd15c', '#6fc3e8'][i % 3] }))
  const HOUSES = [[34, 262, 20], [92, 274, 24], [26, 224, 18], [108, 226, 20]]
  const VILLAGE = [[664, 442, 22], [742, 440, 24], [682, 372, 20], [740, 376, 20]]
</script>

<g aria-hidden="true">
  <defs>
    <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#33255c" /><stop offset="1" stop-color="#a9708d" /></linearGradient>
    <linearGradient id="dry" x2="0" y2="1"><stop stop-color="#7d7050" /><stop offset=".5" stop-color="#5f6b48" /><stop offset="1" stop-color="#6d7550" /></linearGradient>
    <linearGradient id="water" x2="0" y2="1"><stop stop-color="#2f7596" /><stop offset="1" stop-color="#1b4562" /></linearGradient>
    <radialGradient id="sand"><stop offset="70%" stop-color="#c79a5f" /><stop offset="100%" stop-color="#c79a5f" stop-opacity="0" /></radialGradient>
  </defs>
  <rect width={W} height="120" fill="url(#dusk)" />
  <path d={RIDGE(-20, 420, 118, 50, 421)} fill="#5c4a76" /><path d={RIDGE(360, 800, 118, 38, 422)} fill="#6a5078" />
  <rect y="112" width={W} height={H - 112} fill="url(#dry)" />
  <!-- The desert, and the park on its pole. -->
  <ellipse cx="500" cy="216" rx="284" ry="172" fill="url(#sand)" />
  {#each RIPPLES as q, i (i)}<path d="M{q.x} {q.y}q{q.w / 2} -7 {q.w} 0" stroke={i % 2 ? '#dcb377' : '#a77d49'} stroke-width="2.500" fill="none" opacity=".7" />{/each}
  <path d="M430 176l-8 112h34l-8-112z" fill="#8f7aa8" /><path d="M430 176l-3 40h28l-3-40z" fill="#a891c0" />
  <path d="M338 104q100-46 200 0l-22 52q-78 34-156 0z" fill="#6b4f96" /><path d="M338 104q100-46 200 0-100 34-200 0z" fill="#9a78c8" /><path d="M392 96q46-60 92 0z" fill="#ffcf6a" /><path d="M438 42v30" stroke="#ffe9b0" stroke-width="4" />
  {#each Array(9) as _, i (i)}<circle cx={358 + i * 20} cy={122 + Math.sin((i / 8) * Math.PI) * 14} r="4" fill={i % 2 ? '#ffd15c' : '#ff8fb8'} />{/each}
  <!-- Coal Comfort. -->
  {#each HOUSES as [x, y, w] (x)}<path d="M{x} {y}h{w}v{w * 0.6}h-{w}z" fill="#8d7a6c" /><path d="M{x - 4} {y}L{x + w / 2} {y - w * 0.5}L{x + w + 4} {y}z" fill="#4d3d46" />{/each}
  <path d="M118 196l34-54 26 20 30-34 24 68z" fill="#5d5068" />
  <!-- The canyon. -->
  <path d="M500 356q60-26 116-6t94 18l-20 26q-52-8-92 22t-118 22z" fill="#a4583c" /><path d="M516 368q54-20 98-2t76 14l-10 10q-44-4-80 20t-90 18z" fill="#6d3327" />
  <path d="M538 352v26M580 344v22M640 354v24" stroke="#c97a52" stroke-width="5" />
  <!-- Mount Nibble, with the house nobody lives in. -->
  <path d="M744 258L806 130 846 96 900 22 944 74 986 44 1052 150 1100 210V268z" fill="#57506f" /><path d="M900 22l24 52-20-10-26 26-8-20zM986 44l24 52-26-14-16 10z" fill="#f0ecff" opacity=".85" /><path d="M806 130l40-34 12 44-34 58z" fill="#6c648a" />
  <path d="M790 352v-34h12v-14h22v14h12v34z" fill="#3b3354" /><path d="M786 318h54l-12-14h-30z" fill="#251f38" />
  {#each VILLAGE as [x, y, w] (x)}<path d="M{x} {y}h{w}v{w * 0.6}h-{w}z" fill="#b39478" /><path d="M{x - 4} {y}L{x + w / 2} {y - w * 0.55}L{x + w + 4} {y}z" fill="#6d3f56" />{/each}
  <!-- The jungle, and what sticks out of it. -->
  <ellipse cx="1000" cy="410" rx="118" ry="126" fill="#1f4c35" />
  <path d="M1064 362v-22h-10v-18h-10v-18h34v18h-8v18h-6z" fill="#8d8468" opacity=".9" />
  <path d="M{SHORE.join('L')}V{H}H0z" fill="url(#water)" /><path d="M{SHORE.join('L')}" stroke="#e2c58f" stroke-width="13" fill="none" opacity=".8" /><path d="M{SHORE.join('L')}" transform="translate(0 7)" stroke="#d8f1f5" stroke-width="2.500" fill="none" opacity=".5" />
  <path d="M130 636q70-10 140-2t150-4 150 0M620 640q80-8 150-2t160-4M260 604q50-8 90-1M560 600q40-6 70-1" stroke="#8fd0f0" stroke-width="2" fill="none" opacity=".4" />
  {#each UMBRELLAS as q, i (i)}<path d="M{q.x} {q.y}v12" stroke="#e9d9b8" stroke-width="2" /><path d="M{q.x - 9} {q.y}q9 -11 18 0z" fill={q.c} />{/each}
  <!-- The rocket leans. It has done so for years. -->
  <g transform="rotate(9 884 520)"><path d="M874 522v-62q10-26 20 0v62z" fill="#cfd6e4" /><path d="M874 496h20v8h-20z" fill="#c8503f" /><path d="M874 522l-9 12v-24zM894 522l9 12v-24z" fill="#8a3a30" /><circle cx="884" cy="474" r="4.500" fill="#3b5b78" /></g>
  {#each TREES as q, i (i)}<path d="M{q.x} {q.y}m{-7 * q.s} 0l{7 * q.s} {-19 * q.s}l{7 * q.s} {19 * q.s}z" fill={q.deep ? (i % 3 ? '#1d6b41' : '#2d8650') : '#4f7a4a'} /><path d="M{q.x - 1.5} {q.y}h3v{4 * q.s}h-3z" fill="#5b4028" />{/each}
</g>
