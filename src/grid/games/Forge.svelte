<script lang="ts">
  import Ball from '../Ball.svelte'
  import Frame from '../../squelch/Frame.svelte'
  import Goals from '../Goals.svelte'
  import { originOf } from '../content'
  import { MARBLES, forgeSteps, opposite, putIn, sides, takeOut, type Forge, type MarbleId, type Sword } from '../puzzles'
  import { store } from '../store.svelte'

  let { p }: { p: Forge } = $props()
  let order = $state<Sword>([])
  const steps = $derived(forgeSteps(p, order))
  const twin = $derived(opposite(p, order))
  const side = $derived(sides(p, order))
  const middle = $derived(p.sockets >> 1)
  /** The heavier side goes down, a little. */
  const tilt = $derived(p.even ? Math.max(-1.6, Math.min(1.6, (side.right - side.left) * 0.16)) : 0)

  /** Into the first hole that is empty. */
  const fill = (id: MarbleId): void => {
    const to = Array.from({ length: p.sockets }).findIndex((_, i) => !order[i])
    if (to >= 0) order = putIn(order, id, to)
  }

  /** The marble in somebody's hand: how far it has come, and which hole it is over. */
  let drag = $state<{ id: MarbleId; pointer: number; x: number; y: number; zoom: number; dx: number; dy: number; over: number } | null>(null)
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

{#snippet marble(id: MarbleId, act: () => void)}
  {@const held = drag?.id === id && (drag.dx || drag.dy) ? drag : null}
  <button class="marble" class:held style:--c={MARBLES[id].color} style:translate={held && `${held.dx}px ${held.dy}px`} onclick={(e) => (dragged && e.detail ? 0 : act())}
    onpointerdown={(e) => grab(e, id)} onpointermove={move} onpointerup={drop} onpointercancel={() => (drag = null)}><Ball {id} /><b>{MARBLES[id].name}</b><small>{MARBLES[id].about}</small><small class="from">{originOf(id) ? `from ${originOf(id)!.name}` : 'from the start'}</small></button>
{/snippet}

{#snippet hint()}
  {#if p.even}<p class="even">It has to balance on hole {middle + 1}: what one side has more than the other does not count.</p>{/if}
{/snippet}
{#snippet board()}
<div class="blade g-time" bind:this={blade} style:rotate="{tilt}deg">
  {#each Array(p.sockets) as _, i (i)}
    {@const extra = twin?.at === i ? twin.adds : 0}
    {@const id = order[i]}
    <div class="socket" class:over={drag?.over === i}>
      {#if id}{@render marble(id, () => (order = takeOut(order, id)))}{:else}<span class="hole">{i + 1}</span>{/if}
      <span class="adds" class:none={!steps[i]}>{steps[i] - extra ? `+${steps[i] - extra}` : extra ? '' : '–'}{#if extra}<em title="From Twin at the other end">+{extra}</em>{/if}</span>
    </div>
  {/each}
</div>
{#if p.even}
  {#snippet weight(n: number, other: number)}<span class="side" class:heavy={n > other}><b>{n}</b>{#if n > other}<small>{n - other} too much</small>{/if}</span>{/snippet}
  <div class="scale" style:grid-template-columns="{middle}fr 1fr {middle}fr">{@render weight(side.left, side.right)}<i class="finger"></i>{@render weight(side.right, side.left)}</div>
{/if}
<div class="bench g-pieces"><small>Your marbles: {store.g.marbles.length} of {Object.keys(MARBLES).length}. {#if store.g.marbles.length < Object.keys(MARBLES).length}The others are out there somewhere.{/if}</small>
  <!-- Everybody has a place of their own here. Nobody moves up when one of them is in the sword. -->
  {#each store.g.marbles as id (id)}<div class="place">{#if !order.includes(id)}{@render marble(id, () => fill(id))}{/if}</div>{/each}</div>
{/snippet}
{#snippet goals()}<Goals {p} value={steps.reduce((a, b) => a + b, 0) - side.lost} unit="sharp" />{/snippet}
{#snippet action()}<button class="go" disabled={!order.some(Boolean)} onclick={() => store.solve([...order])}>Forge it</button>{/snippet}
<Frame rule="The marbles work from left to right. Click one to put it in or take it out, or drag it to any hole." width={660} {hint} {board} {goals} {action} moves={order.join()} reached={order.filter(Boolean).length === Math.min(p.sockets, store.g.marbles.length)} />

<style>
  .blade { display: flex; gap: 6px; padding: 9px 26px 9px 9px; background: linear-gradient(#aeb8c8, #7d8798 45%, #5d6779); border-radius: 8px 30px 30px 8px; transform-origin: calc(50% - 8.5px) 100%; transition: rotate 0.35s; }
  .socket { flex: 1; display: grid; justify-items: center; gap: 4px; }
  .adds em { margin-left: 5px; font-style: normal; color: #b02a78; }
  .adds em:first-child { margin-left: 0; }
  .even { color: #ffd9a0; }
  .scale { display: grid; align-items: start; justify-items: center; height: 34px; padding: 0 26px 0 9px; }
  .side { display: flex; align-items: baseline; gap: 6px; padding-top: 7px; font-size: 19px; font-variant-numeric: tabular-nums; }
  .side small { font-size: 12.5px; color: #ff8a73; }
  .finger { width: 20px; height: 34px; background: linear-gradient(90deg, #e9b48c, #ffd9b8 45%, #d99a70); border-radius: 10px 10px 0 0; }
  .hole { display: grid; place-items: center; width: 100%; min-height: 80px; border: 2px dashed #3a4356; border-radius: 7px; color: #2c3342; font-size: 20px; font-weight: bold; }
  .adds { padding: 0 9px; font-size: 18px; font-weight: bold; color: #10251a; background: #eafff2; border-radius: 6px; font-variant-numeric: tabular-nums; }
  .none { color: #6b6f7c; background: #cdd4df; }
  .bench { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; min-height: 192px; margin-top: 8px; align-content: start; }
  .place { min-height: 80px; border-radius: 7px; background: #ffffff08; }
  .bench > small { grid-column: 1 / -1; color: var(--dim); }
  .marble { display: grid; justify-items: center; width: 100%; min-height: 80px; padding: 5px 2px; background: #1c1531; border-color: #453768; line-height: 1.2; }
  .marble { touch-action: none; user-select: none; }
  .held { position: relative; z-index: 5; cursor: grabbing; box-shadow: 0 6px 14px #0009; transition: none; }
  .over { border-radius: 7px; outline: 3px solid var(--gold); outline-offset: 1px; }
  .marble .from { font-size: 11px; color: var(--gold); }
  .marble small { font-size: 12px; }
  @media (prefers-reduced-motion: reduce) { .blade { transition: none; } }
</style>
