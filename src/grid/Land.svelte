<script lang="ts" module>
  // The land behind the second map: hills at the back, the sea in front, and a ship that is much too large. Nothing in it can be clicked, so nothing in it may look like a way.
  import { noise } from '../journey/draw'
  import { H, W, near } from './City.svelte'

  interface Tree { x: number; y: number; s: number; dark: boolean }
  /** Where the sea begins. */
  const shore = (x: number): number => (x < 316 ? 372 : x < 460 ? 372 + (x - 316) * 1.42 : Math.min(H, 576 + (x - 460) * 0.16))
  const SHORE = Array.from({ length: 56 }, (_, i) => `${i * 20} ${(shore(i * 20) + Math.sin(i * 1.7) * 3).toFixed(1)}`)
  const inWood = (x: number, y: number): boolean => ((x - 930) / 120) ** 2 + ((y - 420) / 96) ** 2 < 1
  const TREES: Tree[] = []
  for (let y = 132, row = 0; y < 640; y += 15, row++) for (let i = 0; i < 46; i++) {
    const x = i * 25 + noise(row, 3) * 22
    if (y > shore(x) - 14 || (x > 395 && x < 660 && y > 318 && y < 520)) continue
    const wood = inWood(x, y)
    if (noise(i, row) > (wood ? 0.24 : 0.955)) TREES.push({ x, y: y + noise(i, row + 40) * 9, s: near(y) * (0.8 + noise(i, row + 80) * 0.5), dark: wood })
  }
  const RIDGE = (far: number, high: number, k: number) => `M0 ${far}L${Array.from({ length: 23 }, (_, i) => `${i * 50} ${(far - high * (0.25 + noise(i, k) * 0.9) * (i % 2 ? 1 : 0.45)).toFixed(0)}`).join('L')}V${far + 30}H0z`
  const STALKS = Array.from({ length: 90 }, (_, i) => ({ x: 56 + noise(i, 11) * 92, y: 262 + noise(i, 12) * 62 }))
  const REEDS = Array.from({ length: 70 }, (_, i) => ({ x: 600 + noise(i, 21) * 190, y: 118 + noise(i, 22) * 130 }))
  const HUTS = [[214, 214, 30], [262, 204, 34], [300, 222, 26], [206, 300, 32], [292, 306, 34]]
  const HOUSES = Array.from({ length: 26 }, (_, i) => ({ x: 402 + (i % 9) * 27 + noise(i, 31) * 9, y: 372 + Math.floor(i / 9) * 52 + noise(i, 32) * 14, w: 18 + noise(i, 33) * 9, h: 16 + noise(i, 34) * 22 }))
</script>

<g aria-hidden="true">
  <defs>
    <linearGradient id="air" x2="0" y2="1"><stop stop-color="#2a2a62" /><stop offset="1" stop-color="#8b7fb8" /></linearGradient>
    <linearGradient id="grass" x2="0" y2="1"><stop stop-color="#4c6e58" /><stop offset=".5" stop-color="#355a3e" /><stop offset="1" stop-color="#274630" /></linearGradient>
    <linearGradient id="sea" x2="0" y2="1"><stop stop-color="#2d6f94" /><stop offset="1" stop-color="#1a4260" /></linearGradient>
    <linearGradient id="hull" x2="0" y2="1"><stop stop-color="#77849f" /><stop offset="1" stop-color="#3b455e" /></linearGradient>
  </defs>
  <rect width={W} height="130" fill="url(#air)" />
  <path d={RIDGE(92, 74, 1)} fill="#635f96" /><path d={RIDGE(118, 56, 2)} fill="#4d5583" />
  <rect y="116" width={W} height={H - 116} fill="url(#grass)" />
  <!-- The city, as far behind as possible. -->
  <path d="M0 236V92h10V70h12v22h8V54h16v62h10V84h12v60h10v92z" fill="#2a2148" /><path d="M8 104h3v4H8zM26 98h3v4h-3zM36 74h3v4h-3zM36 100h3v4h-3zM62 104h3v4h-3zM26 128h3v4h-3z" fill="#ffd98a" opacity=".7" />
  <ellipse cx="102" cy="292" rx="58" ry="38" fill="#a8883c" />{#each STALKS as q, i (i)}<path d="M{q.x} {q.y}v-9" stroke={i % 3 ? '#e0bd5a' : '#c79a3c'} stroke-width="2.500" />{/each}
  <ellipse cx="176" cy="172" rx="50" ry="25" fill="#3f86a4" /><ellipse cx="170" cy="167" rx="34" ry="14" fill="#6fb4cc" opacity=".45" />
  {#each HUTS as [x, y, w] (x)}<path d="M{x} {y}h{w}v{w * 0.6}h-{w}z" fill="#c9a67c" /><path d="M{x - 4} {y}L{x + w / 2} {y - w * 0.55}L{x + w + 4} {y}z" fill="#a4503f" /><path d="M{x + w * 0.36} {y + w * 0.6}v-{w * 0.34}h{w * 0.26}v{w * 0.34}z" fill="#4a3022" />{/each}
  <!-- The farm. -->
  <path d="M352 192h118M352 202h118M356 184v26M378 184v26M400 184v26M422 184v26M444 184v26M466 184v26" stroke="#b98a58" stroke-width="3" /><path d="M486 196l30-24 30 24v34h-60z" fill="#97432f" /><path d="M480 198l36-29 36 29-5 5-31-25-31 25z" fill="#e4d3b0" /><path d="M504 230v-22h24v22z" fill="#2a1712" />
  <!-- The swamp. -->
  <ellipse cx="694" cy="184" rx="112" ry="72" fill="#2c4638" /><ellipse cx="664" cy="176" rx="42" ry="14" fill="#48705c" /><ellipse cx="726" cy="214" rx="48" ry="15" fill="#48705c" /><ellipse cx="704" cy="136" rx="40" ry="10" fill="#48705c" />
  {#each REEDS as q, i (i)}<path d="M{q.x} {q.y}v-11" stroke="#7fa05c" stroke-width="2" /><path d="M{q.x} {q.y - 11}v-4" stroke="#6b4a30" stroke-width="3.500" />{/each}
  <!-- The mine and its mountain. -->
  <path d="M766 262L800 172 832 120 868 74 906 118 944 98 976 176 958 226 880 262z" fill="#5a5675" /><path d="M868 74l24 42-22-6-20 14zM944 98l12 34-18-8z" fill="#e8e6ff" opacity=".75" /><path d="M800 172l32-52 14 30-26 40z" fill="#6d6a8c" />
  <path d="M800 262v-34q20-26 42 0v34z" fill="#1a1328" /><path d="M796 264v-38h6v38zM840 264v-38h6v38zM794 222h54v7h-54z" fill="#9a6c48" />
  <!-- Fort Condo. -->
  <path d="M948 250q50-70 122-8l22 30H930z" fill="#4b7050" /><path d="M978 224V122h64v102z" fill="#b9a48c" /><path d="M970 122h80l-14-24h-52z" fill="#93503f" /><path d="M986 134h12v14h-12zM1004 134h12v14h-12zM1022 134h12v14h-12zM986 158h12v14h-12zM1022 158h12v14h-12zM986 184h12v14h-12zM1004 184h12v14h-12zM1022 184h12v14h-12z" fill="#ffe08a" opacity=".75" /><path d="M1004 158h12v14h-12z" fill="#4a3d52" />
  <ellipse cx="904" cy="292" rx="66" ry="26" fill="#3f86a4" /><ellipse cx="896" cy="287" rx="46" ry="14" fill="#6fb4cc" opacity=".4" />
  <ellipse cx="1062" cy="438" rx="46" ry="50" fill="#38756f" />
  <ellipse cx="930" cy="424" rx="124" ry="98" fill="#1e4a30" />
  <path d="M{SHORE.join('L')}V{H}H0z" fill="url(#sea)" /><path d="M{SHORE.join('L')}" stroke="#a8dcf0" stroke-width="2.500" fill="none" opacity=".4" />
  <path d="M10 636q60-10 120-2t150-4 150 0M470 616q70-10 140-2t150-2M800 640q60-8 120-2M330 540q20-6 44-1" stroke="#8fd0f0" stroke-width="2" fill="none" opacity=".45" />
  <!-- The harbour on top of the harbour, and its cannon. -->
  <path d="M388 344h262l24 34v128H452L388 396z" fill="#5b5a7e" /><path d="M388 344h262l24 34H412z" fill="#8886ad" /><path d="M412 378v24M452 378v112M500 378v128M560 378v128M620 378v128M668 378v128" stroke="#46456a" stroke-width="5" />
  {#each HOUSES as q, i (i)}<rect x={q.x} y={q.y} width={q.w} height={q.h} fill={i % 3 ? '#4b4a70' : '#615f8a'} /><path d="M{q.x + 4} {q.y + 5}h4v5h-4zM{q.x + 11} {q.y + 5}h4v5h-4z" fill="#ffd98a" opacity={noise(i, 41) > 0.5 ? 0.75 : 0.2} />{/each}
  <path d="M640 330L372 300v-22L640 292z" fill="#9aa5bf" /><path d="M640 292L372 278v7L640 303z" fill="#d3dcec" /><path d="M640 280h44v70h-44z" fill="#6f7a96" /><path d="M364 272h14v34h-14z" fill="#6f7a96" />
  <!-- The ship. Whatever happens on board is drawn where it happens. -->
  <path d="M20 420H304L270 624H64z" fill="url(#hull)" /><path d="M20 420H304l-4 20H25z" fill="#b8503f" /><path d="M42 552h240l-5 26H49z" fill="#2c354c" opacity=".6" />
  <path d="M74 420V352h120v68z" fill="#d9dfec" /><path d="M66 344h136v12H66z" fill="#8d9ab5" /><path d="M150 344v-34h26v34z" fill="#b8503f" /><path d="M150 318h26v8h-26z" fill="#fff" /><path d="M162 304q14-18 34-16" stroke="#cfd8ea" stroke-width="9" stroke-linecap="round" fill="none" opacity=".35" />
  {#each [252, 268, 284] as x (x)}<circle cx={x} cy="480" r="6" fill="#1b2438" stroke="#cfd8ea" stroke-width="2" />{/each}
  <path d="M304 470L404 452" stroke="#4a3324" stroke-width="12" /><path d="M304 470L404 452" stroke="#7d5a3e" stroke-width="9" stroke-dasharray="5 3" />
  {#each TREES as q, i (i)}<path d="M{q.x} {q.y}m{-7 * q.s} 0l{7 * q.s} {-20 * q.s}l{7 * q.s} {20 * q.s}z" fill={q.dark ? (i % 3 ? '#1f6a3c' : '#2b8049') : '#3c7d4c'} /><path d="M{q.x - 1.5} {q.y}h3v{4 * q.s}h-3z" fill="#5b4028" />{/each}
</g>
