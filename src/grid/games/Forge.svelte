<script lang="ts">
  // The sword lies on the anvil, the marbles on the workbench in front of it.
  import Backdrop from '../Backdrop.svelte'
  import Ball from '../Ball.svelte'
  import Frame from '../../squelch/Frame.svelte'
  import Goals from '../Goals.svelte'
  import { originOf } from '../content'
  import { MARBLES, forgeSteps, opposite, putIn, sides, takeOut, type Forge, type MarbleId, type Sword } from '../puzzles'
  import { smithy } from '../stages'
  import { store } from '../store.svelte'

  let { p }: { p: Forge } = $props()
  let order = $state<Sword>([])
  const steps = $derived(forgeSteps(p, order))
  const twin = $derived(opposite(p, order))
  const side = $derived(sides(p, order))
  const middle = $derived(p.sockets >> 1)
  /** The heavier side goes down, a little. */
  const tilt = $derived(p.even ? Math.max(-1.6, Math.min(1.6, (side.right - side.left) * 0.16)) : 0)

  const W = 660
  const ALL = Object.keys(MARBLES).length
  /** Hilt and tip have no holes. The middle of the blade is what the sword turns around. */
  const [HILT, TIP, SWORD] = [74, 44, 32]
  const mid = (HILT + W - TIP) / 2
  const rest = SWORD + 122
  const bench = $derived(rest + (p.even ? 48 : 34))
  /** The hammer comes down. */
  const forges = $derived(store.g.run.phase === 'work')

  /** Into the first hole that is empty. */
  const fill = (id: MarbleId): void => {
    const to = Array.from({ length: p.sockets }).findIndex((_, i) => !order[i])
    if (to >= 0) order = putIn(order, id, to)
  }

  /** The marble in somebody's hand: how far it has come, and which hole it is over. */
  let drag = $state<{ id: MarbleId; pointer: number; x: number; y: number; zoom: number; dx: number; dy: number; over: number } | null>(null)
  /** Whoever is dragged is above everything else. */
  const lifted = $derived(!!drag && order.includes(drag.id))
  /** A drag ends with a click, too. That one does not count. */
  let dragged = false
  let blade = $state<HTMLElement>()

  /** The nearest hole for whoever is over the sword. */
  function holeAt(x: number, y: number): number {
    const near = 14, r = blade!.getBoundingClientRect()
    if (x < r.left - near || x > r.right + near || y < r.top - near || y > r.bottom + near) return -1
    const far = [...blade!.querySelectorAll('.socket')].map((s) => ((b) => Math.abs((b.left + b.right) / 2 - x))(s.getBoundingClientRect()))
    return far.indexOf(Math.min(...far))
  }
  function grab(e: PointerEvent & { currentTarget: HTMLElement }, id: MarbleId): void {
    if (e.button || drag) return
    dragged = false
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    // The board is drawn as large as there is room.
    drag = { id, pointer: e.pointerId, x: e.clientX, y: e.clientY, zoom: el.getBoundingClientRect().width / el.offsetWidth || 1, dx: 0, dy: 0, over: -1 }
  }
  function move(e: PointerEvent): void {
    if (drag?.pointer !== e.pointerId) return
    const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y]
    if (!dragged && Math.hypot(dx, dy) < 6) return
    dragged = true
    Object.assign(drag, { dx: dx / drag.zoom, dy: dy / drag.zoom, over: holeAt(e.clientX, e.clientY) })
  }
  function drop(e: PointerEvent): void {
    if (drag?.pointer !== e.pointerId) return
    const { id, over } = drag
    drag = null
    if (dragged) order = over < 0 ? takeOut(order, id) : putIn(order, id, over)
  }
</script>

{#snippet marble(id: MarbleId, act: () => void, waits = false)}
  {@const held = drag?.id === id && (drag.dx || drag.dy) ? drag : null}
  <button class="marble" class:held disabled={forges} style:translate={held && `${held.dx}px ${held.dy}px`} onclick={(e) => (dragged && e.detail ? 0 : act())}
    onpointerdown={(e) => grab(e, id)} onpointermove={move} onpointerup={drop} onpointercancel={() => (drag = null)}><Ball {id} size={waits ? 34 : 31} /><b>{MARBLES[id].name}</b><small>{MARBLES[id].about}</small>{#if waits}<small class="from">{originOf(id) ? originOf(id)!.name : 'from the start'}</small>{/if}</button>
{/snippet}

{#snippet hint()}
  {#if p.even}<p class="even">It has to balance on hole {middle + 1}: what one side has more than the other does not count.</p>{/if}
{/snippet}
{#snippet board()}
<div class="smithy" class:forges style:height="{bench + 108}px">
  <Backdrop width={W} height={bench + 108} paint={() => smithy(mid, rest, bench, !!p.even)} />
  <i class="fire" style:left="{mid}px" style:top="{bench}px"></i>
  <div class="sword" class:lifted style:top="{SWORD}px" style:height="{rest - SWORD}px" style:rotate="{tilt}deg" style:transform-origin="{mid}px 100%">
    <i class="grip"></i><i class="guard"></i><i class="steel" style:left="{HILT - 10}px"></i>
    <div class="blade g-time" bind:this={blade} style:left="{HILT}px" style:right="{TIP}px">
      {#each Array(p.sockets) as _, i (i)}
        {@const extra = twin?.at === i ? twin.adds : 0}
        {@const id = order[i]}
        <div class="socket" class:over={drag?.over === i} style:--i={i}>
          {#if id}{@render marble(id, () => (order = takeOut(order, id)))}{:else}<span class="hole">{i + 1}</span>{/if}
          <span class="adds" class:none={!steps[i]}>{steps[i] - extra ? `+${steps[i] - extra}` : extra ? '' : '–'}{#if extra}<em title="From Twin at the other end">+{extra}</em>{/if}</span>
        </div>
      {/each}
    </div>
  </div>
  {#if p.even}
    {#snippet weight(n: number, other: number)}<span class="side" class:heavy={n > other}><b>{n}</b>{#if n > other}<small>{n - other} too much</small>{/if}</span>{/snippet}
    <div class="scale" style:top="{rest + 8}px" style:left="{HILT}px" style:right="{TIP}px">{@render weight(side.left, side.right)}{@render weight(side.right, side.left)}</div>
  {/if}
  {#if forges}
    <svg class="hammer" viewBox="0 0 30 22" width="120" height="88" shape-rendering="crispEdges" aria-hidden="true" style:left="{mid - 34}px" style:top="{SWORD - 58}px"><path fill="#7d5a40" d="M12 6h18v4H12z" /><path fill="#a37a58" d="M12 6h18v1H12z" /><path fill="#4a5162" d="M2 0h10v16H2z" /><path fill="#9aa5b8" d="M2 0h3v16H2z" /><path fill="#c3ccda" d="M1 14h12v3H1z" /></svg>
    <span class="sparks" style:left="{mid}px" style:top="{SWORD + 8}px">{#each Array(22) as _, i (i)}<i style:--a="{-170 + i * 7.6}deg" style:--far="{70 + ((i * 37) % 90)}px" style:--late="{i % 2 ? 0.27 : 0.67}s"></i>{/each}</span>
  {/if}
  <div class="bench g-pieces" style:top="{bench}px" style:--n={ALL}>
    <!-- Everybody has a place of their own here. Nobody moves up when one of them is in the sword. -->
    {#each store.g.marbles as id (id)}<div class="place">{#if !order.includes(id)}{@render marble(id, () => fill(id), true)}{/if}</div>{/each}
    {#each Array(ALL - store.g.marbles.length) as _, i (i)}<div class="place missing" title="Still out there somewhere">?</div>{/each}
  </div>
</div>
{/snippet}
{#snippet goals()}<Goals {p} value={steps.reduce((a, b) => a + b, 0) - side.lost} unit="sharp" />{/snippet}
{#snippet action()}<button class="go" disabled={!order.some(Boolean) || forges} onclick={() => store.solve([...order])}>Forge it</button>{/snippet}
<Frame rule="The marbles work from left to right. Click one to put it in or take it out, or drag it to any hole." width={W} {hint} {board} {goals} {action} moves={order.join()} reached={order.filter(Boolean).length === Math.min(p.sockets, store.g.marbles.length)} />

<style>
  .smithy { position: relative; }
  .even { color: #ffd9a0; }
  .fire { position: absolute; width: 420px; height: 300px; translate: -50% -72%; pointer-events: none; background: radial-gradient(closest-side, #ff9a3c55, #ff7a2822 55%, #0000); animation: flicker 2.6s infinite; }
  .sword { position: absolute; left: 0; right: 0; transition: rotate 0.35s; }
  .sword.lifted { z-index: 3; }
  .steel { position: absolute; top: 0; bottom: 0; right: 0; background: linear-gradient(#e6edf7 0 4px, #b4bfcf 4px 46%, #97a2b5 46% 88%, #6a7488 88%); clip-path: polygon(0 0, calc(100% - 40px) 0, 100% 50%, calc(100% - 40px) 100%, 0 100%); }
  .guard { position: absolute; left: 52px; top: -12px; bottom: -12px; width: 14px; z-index: 1; border-radius: 3px; background: linear-gradient(90deg, #f0cf72 0 4px, #d2a63c 4px 10px, #8f6d20 10px); }
  .grip { position: absolute; left: 0; top: 36px; bottom: 36px; width: 54px; border-radius: 10px 0 0 10px; background: linear-gradient(90deg, #d2a63c 0 12px, #0000 12px), repeating-linear-gradient(100deg, #7a4a2c 0 8px, #53301b 8px 12px); }
  .blade { position: absolute; top: 7px; display: flex; gap: 6px; }
  .socket { flex: 1; display: grid; justify-items: center; gap: 3px; }
  .hole { display: grid; place-items: center; width: 100%; height: 83px; background: #2b3242; border-radius: 9px; box-shadow: inset 0 3px #171b26, inset 0 -2px #dfe7f344; color: #8391a8; font-size: 22px; font-weight: bold; }
  .adds { padding: 0 9px; font-size: 18px; line-height: 23px; font-weight: bold; color: #10251a; background: #eafff2; border-radius: 6px; font-variant-numeric: tabular-nums; }
  .adds em { margin-left: 5px; font-style: normal; color: #b02a78; }
  .adds em:first-child { margin-left: 0; }
  .none { color: #5b6170; background: #cdd4df; }
  .marble { display: grid; justify-items: center; align-content: start; width: 100%; min-height: 76px; padding: 3px 1px; background: none; border-color: transparent; line-height: 1.12; opacity: 1; touch-action: none; user-select: none; cursor: grab; }
  .marble b { font-size: 14.5px; }
  .marble small { font-size: 12px; color: #e8dccb; }
  .marble .from { margin-top: 1px; font-size: 11px; color: var(--gold); }
  .marble > :global(i) { box-shadow: 0 3px 5px #0009; }
  .socket .marble { height: 83px; background: #2b3242; border-radius: 9px; box-shadow: inset 0 3px #171b26, inset 0 -2px #dfe7f344; }
  .held { position: relative; z-index: 5; cursor: grabbing; }
  .held.marble { background: #2b3242; border-color: var(--gold); box-shadow: 0 8px 16px #000a; }
  .over { border-radius: 9px; outline: 3px solid #ffb300; outline-offset: 1px; }
  .scale { position: absolute; display: flex; justify-content: space-between; padding: 0 60px; }
  .side { display: flex; align-items: baseline; gap: 6px; padding: 0 10px; background: #1b110ce6; border-radius: 12px; font-size: 19px; font-variant-numeric: tabular-nums; }
  .side small { font-size: 12.5px; color: #ff8a73; }
  .bench { position: absolute; left: 0; right: 0; z-index: 2; height: 108px; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 5px; padding-top: 11px; }
  .sword.lifted ~ .bench { z-index: 1; }
  .bench::before { content: ''; position: absolute; z-index: -1; inset: 0 -320px -200px; background: linear-gradient(#a37a58 0 2px, #7d5a40 2px 8px, #23150e 8px 10px, #0000 10px), repeating-linear-gradient(90deg, #23150e 0 2px, #4a3022 2px 130px, #412a1e 130px 132px); }
  .place { display: grid; min-height: 92px; border-radius: 10px; background: #2a1a12; box-shadow: inset 0 3px #1a0f0a, inset 0 -2px #6b4a3555; }
  .missing { place-items: center; color: #6b4a35; font-size: 26px; font-weight: bold; }
  .hammer { position: absolute; z-index: 4; transform-origin: 100% 40%; animation: strike 0.4s 2 both ease-in; }
  .sparks { position: absolute; z-index: 4; }
  .sparks i { position: absolute; width: 5px; height: 5px; background: #ffd15c; opacity: 0; rotate: var(--a); animation: spark 0.4s var(--late) both ease-out; }
  .forges .steel { animation: glow 1s both; }
  .forges .adds { animation: ring 0.3s calc(0.3s + var(--i) * 0.07s) 1; }
  @keyframes flicker { 0%, 100% { opacity: 0.75; } 22% { opacity: 1; } 41% { opacity: 0.8; } 63% { opacity: 1; } 80% { opacity: 0.7; } }
  @keyframes strike { from { rotate: 0deg; } 35% { rotate: 38deg; } 72%, 100% { rotate: -14deg; } }
  @keyframes spark { 1% { opacity: 1; } to { opacity: 0; transform: translateX(var(--far)); } }
  @keyframes glow { 25% { filter: none; } 60%, 100% { filter: sepia(1) saturate(3.5) hue-rotate(-18deg) brightness(1.08); } }
  @keyframes ring { 50% { transform: scale(1.35); } }
  @media (prefers-reduced-motion: reduce) { .sword { transition: none; } .fire, .hammer, .sparks i, .forges .adds { animation: none; } .hammer { display: none; } }
</style>
