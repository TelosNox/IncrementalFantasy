<script lang="ts">
  import { art } from '../../journey/draw'
  import { HELP, NAMES } from '../boards'
  import Goals from '../Goals.svelte'
  import { BLOOM, beamsOf, fits, loadValue, plantable, shape, smells, squares, startLoad, sticksOut, type HeroId, type Load, type Stowed, type XY } from '../puzzles'

  let { p, crew, most, done }: { p: Load; crew: HeroId[]; most: number; done: (value: number) => void } = $props()
  const COLORS = ['#c9764a', '#5b9bd5', '#c7a13c', '#7fb069', '#b277c9', '#d96c86', '#6fc1b8', '#e8e0ff']
  const SIZE = 40
  const SMALL = 15
  const has = (id: HeroId) => crew.includes(id)
  // svelte-ignore state_referenced_locally
  let s = $state<Stowed>(startLoad(p))
  type What = number | 'flower'
  /** In the hand: which one, at which of its squares, and where the pointer is. */
  let hand = $state<{ what: What; grab: XY; x: number; y: number; from: XY; moved: boolean; down: boolean } | null>(null)
  let over = $state<{ kind: 'hold'; at: XY } | { kind: 'barrel' } | null>(null)
  let board: HTMLElement
  let away = $state(false)
  const box = (cells: XY[]): XY => [Math.max(...cells.map((c) => c[0])) + 1, Math.max(...cells.map((c) => c[1])) + 1]
  const list = $derived(p.crates.map((_, i) => i).filter((i) => !p.crates[i].by || has(p.crates[i].by!)))
  const without = (q: Stowed, what: What): Stowed => (what === 'flower' ? { ...q, flower: null } : { ...q, at: q.at.map((a, i) => (i === what ? null : a)) })
  const base = $derived(hand ? without(s, hand.what) : s)

  /** How things would be if the hand opened here, or null if there is no room. */
  const drop = $derived.by((): Stowed | null => {
    if (!hand || !over) return null
    const { what } = hand
    if (over.kind === 'barrel') return what === 'flower' || !has('barrel') ? null : { ...base, at: base.at.map((a, i) => (i === what ? 'barrel' : a === 'barrel' ? null : a)) }
    if (what === 'flower') return plantable(p, base, over.at) ? { ...base, flower: over.at } : null
    const { at } = over
    return fits(p, base, crew, what, at) ? { ...base, at: base.at.map((a, i) => (i === what ? at : a)) } : null
  })
  const view = $derived(drop ?? (hand?.moved ? base : s))

  function track(e: PointerEvent) {
    if (!hand) return
    hand.x = e.clientX
    hand.y = e.clientY
    hand.moved ||= Math.hypot(e.clientX - hand.from[0], e.clientY - hand.from[1]) > 6
    if (!hand.moved) return
    const r = board.getBoundingClientRect()
    const at: XY = [Math.floor(((e.clientX - r.left) / r.width) * (p.w + 2)) - 1 - hand.grab[0], Math.floor(((e.clientY - r.top) / r.height) * (p.h + 2)) - 1 - hand.grab[1]]
    const on = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
    over = on ? { kind: 'hold', at } : document.elementsFromPoint(e.clientX, e.clientY).some((q) => q.closest('.shoulder')) ? { kind: 'barrel' } : null
  }
  function grab(e: PointerEvent, what: What, at: XY) {
    if (away || e.button || hand) return
    e.preventDefault()
    e.stopPropagation()
    hand = { what, grab: at, x: e.clientX, y: e.clientY, from: [e.clientX, e.clientY], moved: false, down: true }
  }
  function release(e: PointerEvent) {
    if (!hand) return
    track(e)
    // A plain click picks it up, the next click puts it down.
    if (hand.down && !hand.moved) return void (hand.down = false)
    // No room: back to where it was. Anywhere else: back to the quay.
    if (drop) s = tidy(drop)
    else if (!over) s = tidy(base)
    hand = over = null
  }
  /** Whatever no longer fits goes back to the quay. */
  function tidy(q: Stowed): Stowed {
    const next: Stowed = { ...q, at: q.at.map((a) => (a === 'barrel' ? a : null)) }
    q.at.forEach((a, i) => a && a !== 'barrel' && fits(p, { ...next, flower: null }, crew, i, a) && (next.at[i] = a))
    if (next.flower && !plantable(p, next, next.flower)) next.flower = null
    return next
  }
  function turn(i: number) {
    if (!has('tofa') || away) return
    const times = ((s.turned?.crate === i ? s.turned.times : 0) + 1) % 4
    if (hand?.what === i) hand.grab = [0, 0]
    s = tidy({ ...s, turned: times ? { crate: i, times } : null })
  }
  function saw(i: number) {
    if (!has('claude') || away) return
    s = tidy({ ...s, sawn: s.sawn === i ? null : i })
  }
  async function sail() {
    away = true
    await new Promise((r) => setTimeout(r, 1300))
    done(loadValue(p, s))
  }
  const key = (e: KeyboardEvent) => e.key.toLowerCase() === 'r' && typeof hand?.what === 'number' && turn(hand.what)
</script>

<svelte:window onpointermove={track} onpointerup={release} onkeydown={key} />

{#snippet crate(i: number, k: number, worth = true)}
  {@const cells = shape(p, s, i)}
  {@const [w, h] = box(cells)}
  <svg width={w * k} height={h * k} viewBox="0 0 {w} {h}">
    {#each cells as [x, y] (`${x},${y}`)}<rect {x} {y} width="1" height="1" fill={COLORS[i]} /><path d="M{x + 0.12} {y + 0.5}h.76" stroke="#00000030" stroke-width=".07" />{/each}
    {#each cells as [x, y] (`${x},${y}`)}
      {#each [[1, 0, 1, 0, 1, 1], [-1, 0, 0, 0, 0, 1], [0, 1, 0, 1, 1, 1], [0, -1, 0, 0, 1, 0]] as [a, b, x1, y1, x2, y2] (`${a},${b}`)}{#if !cells.some((c) => c[0] === x + a && c[1] === y + b)}<path d="M{x + x1} {y + y1}L{x + x2} {y + y2}" stroke="#1b1230" stroke-width=".12" stroke-linecap="round" />{/if}{/each}
    {/each}
    {#if worth}{@const [x, y] = cells[Math.floor(cells.length / 2)]}<text x={x + 0.5} y={y + 0.68} text-anchor="middle" font-size=".52" font-weight="bold" fill="#1b1230">{p.crates[i].worth}</text>{/if}
  </svg>
{/snippet}

<div class="ship" class:away style:--k="{SIZE}px" style:height="{(p.h + 2) * SIZE}px">
  <div class="hold" bind:this={board} style:width="{(p.w + 2) * SIZE}px" style:height="{(p.h + 2) * SIZE}px">
    <span class="hull" style:inset="{SIZE - 6}px"></span>
    {#each Array(p.w * p.h) as _, i (i)}<i class="cell" style:left="{((i % p.w) + 1) * SIZE}px" style:top="{(Math.floor(i / p.w) + 1) * SIZE}px"></i>{/each}
    {#each p.beams as [x, y], i (i)}
      <button class="beam" class:sawn={s.sawn === i} class:mine={has('claude')} disabled={!has('claude') || away || !!hand} title={has('claude') ? (s.sawn === i ? 'Put the beam back' : 'Claude saws this one out') : 'A beam'} style:left="{(x + 1) * SIZE}px" style:top="{(y + 1) * SIZE}px" onclick={() => saw(i)}><svg viewBox="0 0 40 40"><path d="M5 5l30 30M35 5L5 35" stroke="#a97c48" stroke-width="8" /></svg></button>
    {/each}
    {#each list as i (i)}
      {@const at = view.at[i]}
      {#if at && at !== 'barrel'}
        <span class="crate" class:ghost={hand?.what === i} class:smells={smells(p, view, i)} role="presentation" style:left="{(at[0] + 1) * SIZE}px" style:top="{(at[1] + 1) * SIZE}px">
          {@render crate(i, SIZE)}
          {#if hand?.what !== i}{#each shape(p, s, i) as [x, y] (`${x},${y}`)}<i role="presentation" style:left="{x * SIZE}px" style:top="{y * SIZE}px" onpointerdown={(e) => grab(e, i, [x, y])}></i>{/each}{/if}
          {#if smells(p, view, i)}{@const [x, y] = shape(p, s, i)[0]}<em style:left="{x * SIZE + 3}px" style:top="{y * SIZE + 2}px">+{BLOOM}</em>{/if}
        </span>
        {#each sticksOut(p, view, i) as [x, y] (`${x},${y}`)}<img class="tail" src={art('herring')} alt="Red Herring sits on it" style:left="{(x + 1) * SIZE}px" style:top="{(y + 1) * SIZE}px" width={SIZE} />{/each}
      {/if}
    {/each}
    {#if view.flower}<span class="pot" class:ghost={hand?.what === 'flower'} role="presentation" style:left="{(view.flower[0] + 1) * SIZE}px" style:top="{(view.flower[1] + 1) * SIZE}px" onpointerdown={(e) => grab(e, 'flower', [0, 0])}>✿</span>{/if}
    {#if hand?.moved && !drop && over?.kind === 'hold'}
      {#each hand.what === 'flower' ? [over.at] : squares(p, base, hand.what, over.at) as [x, y] (`${x},${y}`)}{#if x >= -1 && y >= -1 && x <= p.w && y <= p.h}<i class="no" style:left="{(x + 1) * SIZE}px" style:top="{(y + 1) * SIZE}px"></i>{/if}{/each}
    {/if}
  </div>
  <div class="helpers">
    {#each crew as id (id)}
      <div class="helper" class:shoulder={id === 'barrel'} class:done={(id === 'claude' && s.sawn !== null) || (id === 'tofa' && !!s.turned) || (id === 'airis' && !!s.flower) || (id === 'barrel' && s.at.includes('barrel')) || (id === 'herring' && list.some((i) => sticksOut(p, s, i).length)) || (id === 'wifi' && !!s.at[p.crates.findIndex((c) => c.by)])}>
        <img src={art(id)} alt={NAMES[id]} title={NAMES[id]} height="28" />
        {#if id === 'barrel'}
          {@const i = view.at.indexOf('barrel')}
          {#if i >= 0}<span class="up" class:ghost={hand?.what === i} role="presentation" onpointerdown={(e) => grab(e, i, [0, 0])}>{@render crate(i, 10, false)}</span><b>{p.crates[i].worth}</b>{:else}<small>{HELP.load[id]}</small>{/if}
        {:else if id === 'airis' && !view.flower && hand?.what !== 'flower'}<span class="pot small" role="presentation" onpointerdown={(e) => grab(e, 'flower', [0, 0])}>✿</span><small>{HELP.load[id]}</small>
        {:else}<small>{HELP.load[id]}</small>{/if}
      </div>
    {/each}
  </div>
</div>
<div class="quay">
  {#each list as i (i)}
    {@const gone = !!view.at[i] || (hand?.what === i && hand.moved)}
    <div class="lot" class:gone>
      <span role="presentation" class="pick" onpointerdown={(e) => { if (gone) return; const r = e.currentTarget.getBoundingClientRect(); const [w, h] = box(shape(p, s, i)); const at: XY = [Math.min(w - 1, Math.floor((e.clientX - r.left) / SMALL)), Math.min(h - 1, Math.floor((e.clientY - r.top) / SMALL))]; grab(e, i, at) }}>{@render crate(i, SMALL, false)}</span>
      <span class="tag"><b>{p.crates[i].worth}</b>{#if has('tofa')}<button class:on={s.turned?.crate === i} disabled={gone || away} title="Tofa turns this one" onclick={() => turn(i)}>↻</button>{/if}{#if p.crates[i].by}<img src={art(p.crates[i].by!)} alt="Found by Wi-Fi" width="20" />{/if}</span>
    </div>
  {/each}
</div>
{#if hand?.moved && !drop}<span class="held" style:--k="{SIZE}px" style:left="{hand.x - (hand.grab[0] + 0.5) * SIZE}px" style:top="{hand.y - (hand.grab[1] + 0.5) * SIZE}px">{#if hand.what === 'flower'}<span class="pot">✿</span>{:else}{@render crate(hand.what, SIZE)}{/if}</span>{/if}
<Goals {p} value={loadValue(p, view)} was={hand ? loadValue(p, s) : undefined} unit="Bills" {most} />
<button class="go" disabled={away || !loadValue(p, s)} onclick={sail}>Cast off</button>

<style>
  .ship { display: flex; gap: 8px; align-items: stretch; background: linear-gradient(#1d3f5c, #17324a); border-radius: 8px; overflow: hidden; }
  .hold { position: relative; flex: none; touch-action: none; transition: translate 1.2s ease-in; }
  .away .hold { translate: -330px 0; }
  .hull { position: absolute; border: 6px solid #7a5533; border-radius: 6px 6px 26px 26px; background: #7a5533; }
  .cell { position: absolute; width: var(--k); height: var(--k); background: #46321f; box-shadow: inset 0 0 0 1px #6b4f33; }
  .beam { position: absolute; width: var(--k); height: var(--k); padding: 0; border: 0; border-radius: 0; background: #1b1230; opacity: 1; }
  .beam.mine:not(:disabled):hover { box-shadow: inset 0 0 0 3px var(--life); }
  .sawn { background: none; box-shadow: inset 0 0 0 2px #a97c4888; }
  .sawn svg { opacity: 0.12; }
  .crate, .pot, .tail, .no { position: absolute; }
  .crate { pointer-events: none; line-height: 0; }
  .crate i { position: absolute; width: var(--k); height: var(--k); pointer-events: auto; cursor: grab; touch-action: none; }
  .crate em { position: absolute; font-style: normal; font-weight: bold; font-size: 13px; line-height: 1; color: #1b1230; background: #ffb3d4; border-radius: 4px; padding: 1px 3px; }
  .ghost { opacity: 0.75; pointer-events: none; }
  .no { width: var(--k); height: var(--k); background: #ff6f5577; pointer-events: none; }
  .tail { pointer-events: none; filter: drop-shadow(0 2px 2px #000); }
  .pot { display: grid; place-items: center; width: var(--k); height: var(--k); font-size: 32px; line-height: 1; color: #ff9bc4; text-shadow: 0 2px 3px #000; cursor: grab; touch-action: none; user-select: none; }
  .pot.small { position: static; flex: none; width: 28px; height: 28px; font-size: 26px; }
  /* Every row as high as the others, so that nothing moves when somebody helps. */
  .helpers { flex: 1; display: grid; grid-auto-rows: minmax(0, 1fr); gap: 3px; padding: 4px 4px 4px 0; }
  .helper { display: flex; align-items: center; gap: 4px; padding: 1px 4px; background: #1b1230aa; border: 2px solid var(--line); border-radius: 6px; line-height: 1.1; }
  .helper > img { flex: none; width: 32px; height: 28px; object-fit: contain; }
  .helper small { font-size: 12px; color: #d5c9ee; }
  .helper.done { border-color: var(--life); }
  .up { line-height: 0; cursor: grab; touch-action: none; }
  .quay { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; padding: 5px; background: #3a3350; border-radius: 8px; min-height: 126px; }
  .lot { display: flex; align-items: center; justify-content: center; gap: 5px; min-height: 58px; }
  .pick { line-height: 0; cursor: grab; touch-action: none; }
  .gone .pick { opacity: 0.12; cursor: default; }
  .gone .tag { opacity: 0.35; }
  .tag { display: grid; justify-items: center; gap: 2px; }
  .tag b { color: var(--gold); line-height: 1; }
  .tag button { padding: 0 4px; line-height: 1.15; font-size: 15px; }
  .held { position: fixed; z-index: 30; pointer-events: none; line-height: 0; opacity: 0.9; }
</style>
