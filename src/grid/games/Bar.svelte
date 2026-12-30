<script lang="ts">
  // The guests wait in the room. Whoever is served sits down at the counter, and the counter is the evening, hour by hour.
  import { art } from '../../journey/draw'
  import Frame from '../../squelch/Frame.svelte'
  import Backdrop from '../Backdrop.svelte'
  import Goals from '../Goals.svelte'
  import { HEROES } from '../content'
  import * as E from '../engine'
  import { BAR_HELP, FRIEND, pours, serve, takes, waits, type Bar } from '../puzzles'
  import { barRoom } from '../stages'
  import { store } from '../store.svelte'

  let { p }: { p: Bar } = $props()
  const W = 520
  /** Where the guests stand. */
  const FEET = 96
  const crew = $derived(store.g.crew)
  let order = $state<number[]>([])
  const served = $derived(serve(p, crew, order))
  const end = $derived(served.at(-1)?.to ?? 0)
  /** Long enough for the most patient guest. */
  const hours = $derived(Math.max(...p.guests.map((_, i) => waits(p, crew, i)), end) + 1)
  const sum = $derived(served.reduce((n, s) => n + s.tip, 0))
  const toggle = (i: number) => (order = order.includes(i) ? order.filter((k) => k !== i) : [...order, i])

  /** Where the counter begins. */
  const top = $derived(p.guests.some((g) => g.friend !== undefined) ? 206 : 192)
  /** A drink that takes no time has a seat of its own in front of the first hour. */
  const lead = $derived(crew.includes('herring') ? 44 : 0)
  const x = (t: number) => lead + (Math.min(t, hours) / hours) * (W - lead)
  const spot = $derived(p.guests.map((_, i) => {
    const s = served.find((q) => q.guest === i)
    if (!s) return { x: ((i + 0.5) * W) / p.guests.length, y: FEET, size: 1, gone: false }
    return s.tip ? { x: s.to === s.from ? lead / 2 : (x(s.from) + x(s.to)) / 2, y: top + 6, size: 0.76, gone: false } : { x: -50, y: FEET, size: 1, gone: true }
  }))
  /** What it would mean to serve this guest now. */
  let look = $state<number | null>(null)
  const peek = $derived(look === null || order.includes(look) ? null : { to: end + takes(p, crew, look, order.length), until: waits(p, crew, look) })
  /** The bar is open: everybody gets what was planned. */
  const opens = $derived(store.g.run.phase === 'work')
  // svelte-ignore state_referenced_locally
  const left = store.g.run.h / E.dayOf(store.g)
</script>

{#snippet hint()}
  <p class="help">{#each crew.filter((id) => BAR_HELP[id]) as id (id)}<span title={HEROES[id].name}><img src={art(id)} alt={HEROES[id].name} height="20" />{BAR_HELP[id]}</span>{/each}</p>
{/snippet}
{#snippet board()}
<div class="room" class:opens style:height="{top + 50}px">
  <Backdrop width={W} height={top + 50} paint={() => barRoom(74, left)} />
  <div class="guests g-pieces" style:--n={p.guests.length} style:height="{top - 42}px">
    {#each p.guests as g, i (i)}
      {@const turn = order.indexOf(i)}
      {@const gone = turn >= 0 && !served[turn].tip}
      {@const late = turn < 0 && end + takes(p, crew, i, order.length) > waits(p, crew, i)}
      <button class:served={turn >= 0} class:late aria-pressed={turn >= 0} disabled={opens} onclick={() => toggle(i)} onpointerenter={() => (look = i)} onpointerleave={() => (look = null)} onfocus={() => (look = i)} onblur={() => (look = null)}>
        <span class="tip"><b>+{g.tip}</b><i class:gone>{gone ? 'gone' : turn >= 0 ? `no. ${turn + 1}` : late ? 'too late' : ''}</i></span>
        <span class="plate"><b>{g.name}</b><small>{#if turn === 0 && !takes(p, crew, i, 0)}<b class="now">no time</b>{:else}takes {pours(p, crew, i)}{/if}</small><small class="waits">waits {waits(p, crew, i)}</small>{#if g.friend !== undefined}<small class="friend" title="+{FRIEND} right after {p.guests[g.friend].name.toLowerCase()}">+{FRIEND} after <img src={art(p.guests[g.friend].art)} alt={p.guests[g.friend].name.toLowerCase()} height="17" /></small>{/if}</span>
      </button>
    {/each}
  </div>
  {#each p.guests as g, i (i)}
    <span class="who" class:gone={spot[i].gone} class:late={!order.includes(i) && end + takes(p, crew, i, order.length) > waits(p, crew, i)} style:translate="calc({spot[i].x}px - 50%) calc({spot[i].y}px - 100%)" style:scale={spot[i].size} style:--i={Math.max(0, order.indexOf(i))}><img src={art(g.art)} alt="" width="62" /></span>
  {/each}
  <div class="counter" style:top="{top}px"></div>
  <div class="evening g-time" style:top="{top - 46}px">
    {#each Array(hours) as _, t (t)}<small class="hour" style:left="{x(t)}px">{t}</small>{/each}
    {#each served as s, i (s.guest)}
      {@const free = s.to === s.from}
      <button class="seat" class:lost={!s.tip} class:free disabled={opens} title="Send away: {p.guests[s.guest].name.toLowerCase()}" onclick={() => toggle(s.guest)} style:left="{free ? 0 : x(s.from)}px" style:width="{free ? lead : x(s.to) - x(s.from)}px" style:--i={i}>
        <svg class="mug" viewBox="0 0 8 8" width="16" height="16" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff3dd" d="M0 0h6v2H0z" /><path fill="#e6a53a" d="M0 2h6v6H0z" /><path fill="#ffd15c" d="M1 2h1v5H1z" /><path fill="#c9b79c" d="M6 2h2v4H6V5h1V3H6z" /></svg>
        <span>{s.tip ? `+${s.tip}` : 'gone'}</span>
        {#if opens && s.tip}<b class="fly">+{s.tip}</b>{/if}
      </button>
    {/each}
    {#if peek && !opens}
      <i class="peek" class:lost={peek.to > peek.until} style:left="{peek.to === end ? 0 : x(end)}px" style:width="{peek.to === end ? lead : x(peek.to) - x(end)}px"></i>
      <i class="until" style:left="{x(peek.until)}px"><small>leaves</small></i>
    {/if}
  </div>
</div>
{/snippet}
{#snippet goals()}<Goals {p} value={sum} unit="tips" />{/snippet}
{#snippet action()}<button class="go" disabled={!order.length || opens} onclick={() => store.solve([...order])}>Open the bar</button>{/snippet}
<Frame rule="Click the guests in the order you serve them. A drink takes its time, and whoever waits too long leaves." width={W} {hint} {board} {goals} {action} moves={order.join()} />

<style>
  .help { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px 20px; color: var(--life); }
  .help span { display: flex; align-items: center; gap: 5px; }
  img { object-fit: contain; }
  .room { position: relative; }
  .guests { position: absolute; inset: 0 0 auto; display: grid; grid-template-columns: repeat(var(--n), 1fr); }
  .guests button { position: relative; display: flex; flex-direction: column; align-items: center; height: 100%; padding: 0; background: none; border: 0; opacity: 1; }
  .tip { display: grid; justify-items: center; gap: 1px; font-size: 17px; line-height: 1; color: var(--gold); }
  .tip b { padding: 2px 8px 3px; background: #1b110ce6; border-radius: 10px; }
  .tip i { font-style: normal; font-weight: bold; font-size: 12.5px; color: var(--life); text-shadow: 0 0 3px #1b110c, 0 0 3px #1b110c, 0 0 3px #1b110c; }
  .plate { position: absolute; top: 95px; left: 3px; right: 3px; display: grid; justify-items: center; padding: 2px 0 3px; line-height: 1.12; background: #1b110ce6; border: 2px solid #775a4b; border-radius: 5px; white-space: nowrap; }
  .plate b { font-size: 13px; }
  .plate small { display: flex; align-items: center; gap: 4px; font-size: 12.5px; color: #d9c6ae; }
  .plate .friend { color: var(--gold); }
  .plate .now { font-size: inherit; color: var(--life); }
  .guests button:hover:not(:disabled) .plate { border-color: var(--life); }
  .served .plate { opacity: 0.55; border-style: dashed; }
  .late .tip { color: #cfa95a; }
  .tip .gone, .late i, .late .waits { color: #ff8a73; }
  .who { position: absolute; left: 0; top: 0; z-index: 2; display: block; pointer-events: none; transform-origin: 50% 100%; transition: translate 0.4s cubic-bezier(0.3, 0, 0.3, 1), scale 0.4s, opacity 0.4s, filter 0.2s; }
  .who img { display: block; }
  .who.late { filter: brightness(0.6) saturate(0.7); }
  .who.gone { opacity: 0; }
  .guests button:hover:not(:disabled) { z-index: 1; }
  .counter { position: absolute; left: -320px; right: -320px; height: 240px; z-index: 3; background: linear-gradient(#9b7863 0 2px, #775a4b 2px 9px, #21150f 9px 11px, #0000 11px), repeating-linear-gradient(90deg, #33231c 0 2px, #4c3329 2px 50px, #3b2821 50px 52px); }
  .evening { position: absolute; left: 0; right: 0; z-index: 4; height: 96px; pointer-events: none; }
  .hour { position: absolute; top: 57px; height: 37px; padding-left: 3px; display: flex; align-items: end; border-left: 2px solid #21150f; font-size: 11.5px; line-height: 1; color: #c9b1a0; }
  .seat { position: absolute; top: 0; height: 81px; padding: 0; pointer-events: auto; background: none; border: 0; opacity: 1; transition: left 0.3s, width 0.3s; }
  .seat > span { position: absolute; inset: 59px 2px 0 3px; display: grid; place-items: center; background: #2f6b4a; border-radius: 4px; font-size: 14px; font-weight: bold; box-shadow: inset 0 2px #ffffff22; }
  .seat:hover:not(:disabled) > span { box-shadow: 0 0 0 2px var(--life); }
  .seat.free > span { background: #8a6416; }
  .seat.lost > span { background: #7a3126; }
  .mug { position: absolute; right: 2px; top: 33px; }
  .fly { position: absolute; left: 0; right: 0; top: 4px; font-size: 21px; color: var(--gold); text-shadow: 0 1px 0 #1b110c, 0 0 4px #1b110c; opacity: 0; animation: fly 0.75s calc(var(--i) * 0.09s) both; }
  .opens .who:not(.gone) img { animation: cheers 0.32s calc(var(--i) * 0.09s) 2; }
  .peek { position: absolute; top: 59px; height: 22px; border: 2px dashed var(--gold); border-radius: 4px; background: #ffd15c22; }
  .peek.lost { border-color: #ff8a73; background: #ff6f5522; }
  .until { position: absolute; top: 24px; height: 70px; border-left: 2px dashed #ff8a73; font-style: normal; }
  .until small { position: absolute; right: 4px; top: -2px; padding: 0 4px; background: #1b110ce6; border-radius: 3px; font-size: 12px; color: #ff8a73; }
  @keyframes cheers { 50% { transform: translateY(-13px); } }
  @keyframes fly { 25% { opacity: 1; } 100% { opacity: 0; transform: translateY(-34px); } }
  @media (prefers-reduced-motion: reduce) { .who, .seat { transition: none; } .opens .who img { animation: none !important; } }
</style>
