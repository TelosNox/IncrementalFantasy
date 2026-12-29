<script lang="ts">
  // The whole road at once: every place is a column, every route a field in it. Below it one place in detail, all its routes side by side.
  import { FINAL, KIND_INFO, PLACES, ROUTES, STATIONS, item } from './content'
  import { art } from './draw'
  import * as E from './engine'
  import { num, span, steps } from './format'
  import Icon from './Icon.svelte'
  import { store } from './store.svelte'

  const g = $derived(store.g)
  const world = $derived(E.roadOf(store.flat))
  const next = $derived(store.next)
  const flag = $derived(store.peek ?? next.steps)
  const now = $derived(g.run.i + (g.run.phase === 'walk' && g.run.total ? 1 - g.run.left / g.run.total : 0))

  /** Places somebody has been to, or stands in front of. */
  const seen = $derived(Math.min(PLACES.length, Math.floor(g.top / E.PER_PLACE) + 1))
  /** The place where the next journey ends. The details show it until you pick another one. */
  const end = $derived(Math.min(seen - 1, Math.floor(next.steps / E.PER_PLACE)))
  const k = $derived(Math.min(seen - 1, store.focus ?? end))
  const from = $derived(k * E.PER_PLACE)
  const known = $derived(g.top > from)
  const hours = $derived(E.hoursAt(store.flat, k, next.ways))
  /** Places the train goes straight through. They are a thin strip, like those nobody knows, so that the others have room. */
  const gone = $derived(PLACES.map((_, n) => E.skipped(store.flat, n)))
  const thin = $derived(PLACES.map((_, n) => gone[n] || n >= seen))
  const wide = $derived(thin.filter((x) => !x).length)
  const widths = $derived(thin.map((x) => (x ? 2.2 : (97.5 - 2.2 * (PLACES.length - wide)) / wide)))
  /** Where a step is on the board, in percent. */
  const pct = (i: number) => {
    const p = Math.min(PLACES.length, Math.floor(i / E.PER_PLACE))
    return widths.slice(0, p).reduce((a, b) => a + b, 0) + (p < PLACES.length ? (widths[p] * (i % E.PER_PLACE)) / E.PER_PLACE : 0)
  }
  const small = $derived(wide > 6)
  /** Skipped places in a row from the train on. */
  const lead = $derived(gone.indexOf(false) < 0 ? gone.length : gone.indexOf(false))
  const boss = $derived(world[from + 2])

  let turned = 0
  /** The wheel leafs through the places, one at a time. */
  function wheel(e: WheelEvent) {
    e.preventDefault()
    const by = Math.sign(e.deltaY || e.deltaX)
    if (!by || e.timeStamp - turned < 70) return
    turned = e.timeStamp
    leaf(by)
  }
  const leaf = (by: number) => (store.focus = Math.max(0, Math.min(seen - 1, k + by)))

  const quest = (place: number, way: number) => store.quests.find((q) => q.place === place && q.way === way)
  const free = (place: number, way: number) => gone[place] && !quest(place, way)
  const mine = (place: number, way: number) => free(place, way) || (!gone[place] && next.ways[place * E.PER_PLACE] === way)
  const fixed = (place: number, way: number) => g.pins[place] === way && !gone[place]
  const sum = (l: E.Look) => Object.values(l.haul).reduce((a, b) => a + b, 0)
  /** What the next journey would be like with this route, in a few words. */
  function change(l: E.Look): string {
    if (l.steps !== next.steps) return steps(l.steps - next.steps)
    const more = sum(l) - sum(next)
    if (more) return `${more > 0 ? '+' : '−'}${num(Math.abs(more))} crates`
    const saves = (l.stop ? l.stop.left - (next.stop?.left ?? 0) : l.left - next.left) / l.budget
    return Math.abs(saves) < 0.005 ? 'makes no difference' : `${saves > 0 ? 'saves' : 'costs'} ${span(Math.abs(saves))}`
  }
  function about(place: number, way: number): string {
    const [fork, leg] = world.slice(place * E.PER_PLACE)
    const w = fork.ways[way]
    const find = leg.ways[way].find
    const q = quest(place, way)
    const brings = find ? `${item(find).name}: ${KIND_INFO[item(find).kind].name} ÷${item(find).cut} ${item(find).stays ? 'for good, only once' : 'until the Meteor falls'}` : w.gives ? `${num(w.amount)} crates for ${E.isOpen(g, w.gives) ? `the ${STATIONS[w.gives].name}` : 'later'}` : 'Brings nothing'
    const does = free(place, way) ? 'Skipped: you get this without spending any time' : fixed(place, way) ? 'Fixed by you. Click to leave it to the plan again' : q ? (q.ready ? 'You can do it now' : 'Still too hard') : 'Click to always take this route'
    return `${PLACES[place].name}, ${ROUTES[w.route].name}\n${brings}\n${does}`
  }
  function peek(place: number, way: number) {
    if (mine(place, way) || quest(place, way)?.ready === false) return
    const l = E.look(store.flat, { pins: { ...store.flat.pins, [place]: way } })
    store.peek = l.steps
    store.hint = change(l)
  }
  const rest = () => ((store.peek = null), (store.hint = ''))
  function take(place: number, way: number) {
    rest()
    store.focus = place
    // Too hard: that would only end the journey there. The details show what is missing.
    if (free(place, way) || quest(place, way)?.ready === false) return
    store.pin(place, fixed(place, way) ? null : way)
  }
</script>

<div class="track panel" onwheel={wheel}>
  <div class="board" style:--cols={[...widths, 2.5].map((w) => `${w}%`).join(' ')}>
    <div class="line">
      {#each PLACES as p, n (p.id)}
        <button class="place" disabled={n >= seen} class:known={g.top > n * E.PER_PLACE} class:shown={n === k} style:--c={p.color} title={gone[n] ? `${p.name}: skipped, and everything there comes along` : n < seen ? `${p.name}: show it below` : 'Nobody knows'} aria-label={n < seen ? p.name : 'Unknown place'} onclick={() => (store.focus = n)}></button>
      {/each}
      <span class="heart" class:known={g.lost} title={g.lost ? FINAL.name : 'Nobody knows'}>{g.lost ? '♥' : '?'}</span>
    </div>
    <div class="fields">
      {#each PLACES as p, n (p.id)}
        <div class="column" class:shown={n === k}>
          {#if gone[n]}
            {@const q = store.quests.find((x) => x.place === n)}
            <button class="gone" class:ready={q?.ready} style:--c={p.color} title="{p.name}: skipped, and everything there comes along{q ? '. The side quest is still to be done' : ''}" onclick={() => (store.focus = n)}>{q ? '!' : ''}</button>
          {:else if g.top > n * E.PER_PLACE}
            {@const at = world[n * E.PER_PLACE]}
            {@const time = E.hoursAt(store.flat, n, next.ways).legs}
            {#each at.ways as w, j (j)}
              {@const find = world[at.i + 1].ways[j].find}
              {@const q = quest(n, j)}
              <button
                class="field" class:last={w.route === 'short'} class:on={mine(n, j)} class:fixed={fixed(n, j)} class:up={q?.ready && !mine(n, j)} class:hard={q && !q.ready} class:wall={mine(n, j) && next.stop && Math.floor(next.stop.step / E.PER_PLACE) === n}
                title={about(n, j)} onpointerenter={() => peek(n, j)} onpointerleave={rest} onclick={() => take(n, j)}
              >
                <span><Icon name={w.route} size={13} />{#if find}<img src={art(item(find).art)} alt={item(find).name} />{:else if w.gives}<Icon name="crate" size={13} color={E.isOpen(g, w.gives) ? STATIONS[w.gives].color : '#8d7fb0'} />{#if !small}{num(w.amount)}{/if}{/if}</span>
                {#if q}<small>{q.ready ? 'ready!' : small ? '' : 'too hard'}</small>{:else if !small}<small>{span((time[j][0] + time[j][1]) / next.budget)}</small>{/if}
              </button>
            {/each}
          {:else if n < seen}<i class="field">?</i><i class="field">?</i><i class="field last">?</i>
          {:else}<i class="field"></i><i class="field"></i><i class="field last"></i>{/if}
        </div>
      {/each}
    </div>
    {#if lead > 2}<span class="lead" style:width="{lead * 2.2}%">{lead} skipped</span>{/if}
    <i class="now" style:left="{pct(now)}%"></i>
    <b class="flag" class:left={flag > E.STEPS * 0.8} class:peek={store.peek !== null} style:left="{pct(flag)}%"><span>{store.hint || (flag >= E.STEPS ? 'to her' : g.plan === 'farm' ? 'Farm' : 'Push')}</span></b>
  </div>

  <div class="head" style:--c={PLACES[k].color}>
    <button class="leaf" disabled={k === 0} aria-label="Place before" onclick={() => leaf(-1)}>◂</button>
    <b>{PLACES[k].name}</b>
    <button class="leaf" disabled={k === seen - 1} aria-label="Next place" onclick={() => leaf(1)}>▸</button>
    <small>{gone[k] ? 'Skipped: no time, and everything comes along.' : next.stop && k === end ? 'The next journey ends here.' : ''}</small>
    {#if k !== end}<button class="back" onclick={() => (store.focus = null)}>Show where the next journey ends</button>
    {:else}<small class="tip">Mouse wheel: other places</small>{/if}
  </div>
  {#if known}
    <div class="routes" class:flash={store.flash} style:--n={world[from].ways.length}>
      {#each world[from].ways as w, j (`${k}/${j}`)}
        {@const second = world[from + 1].ways[j]}
        {@const q = quest(k, j)}
        {@const [a, b] = hours.legs[j]}
        <button class="route" class:on={mine(k, j)} class:fixed={fixed(k, j)} class:up={!mine(k, j) && q?.ready} disabled={(q && !q.ready) || free(k, j)} title={ROUTES[w.route].about} onpointerenter={() => peek(k, j)} onpointerleave={rest} onclick={() => take(k, j)}>
          <b><Icon name={w.route} size={14} /> {ROUTES[w.route].name}</b>
          <em>{free(k, j) ? 'comes along' : fixed(k, j) ? 'fixed ✕' : mine(k, j) ? 'by plan' : q ? (q.ready ? 'ready!' : 'too hard') : ''}</em>
          {#each [w, second] as l, m (m)}
            {#if l.m}<span class:stop={mine(k, j) && next.stop?.step === from + m}><Icon name={l.kind} size={14} /> {l.name}</span><small class:stop={mine(k, j) && next.stop?.step === from + m}>{span((m ? b : a) / next.budget)}</small>
            {:else}<span class="dim">straight to the boss</span><small></small>{/if}
          {/each}
          <span class="gives">
            {#if second.find}<img src={art(item(second.find).art)} alt="" /> <Icon name={item(second.find).kind} size={13} />÷{item(second.find).cut} {item(second.find).name}
            {:else if w.gives}+{num(w.amount)} <Icon name="crate" size={13} color={E.isOpen(g, w.gives) ? STATIONS[w.gives].color : '#8d7fb0'} /> {E.isOpen(g, w.gives) ? STATIONS[w.gives].name : 'for later'}
            {:else}<i class="dim">brings nothing</i>{/if}
          </span>
          <strong>{second.find ? (item(second.find).stays ? 'for good' : 'this journey') : ''}</strong>
        </button>
      {/each}
      <div class="route boss" title="The boss waits on every route" class:stop={next.stop?.step === from + 2}>
        {#if g.top > from + 2}
          <b><Icon name="boss" size={14} /> {boss.ways[0].name}</b><em></em>
          <span><Icon name="fights" size={14} /> Boss</span><small>{span(hours.boss / next.budget)}</small>
          {#if boss.ways[0].gives}<span class="gives">+{num(boss.ways[0].amount)} <Icon name="crate" size={13} color={STATIONS[boss.ways[0].gives].color} /> {STATIONS[boss.ways[0].gives].name}</span>{/if}
        {:else}<b><Icon name="boss" size={14} color="#8d7fb0" /> Whoever lives here</b>{/if}
      </div>
    </div>
  {:else if g.run.phase !== 'choose'}<p class="new">Nobody has been here yet. You pick a route when the group arrives.</p>{/if}
</div>

<style>
  .track { padding: 18px 8px 6px; border-radius: 0; border-top: 0; display: grid; gap: 4px; }
  .board { position: relative; }
  .line, .fields { display: grid; grid-template-columns: var(--cols); }
  .place { height: 10px; padding: 0; border: 0; border-left: 2px solid var(--night); border-radius: 0; background: #3b2f55; opacity: 1; }
  .place.known { background: var(--c); }
  .place.shown { box-shadow: 0 0 0 2px #fff; z-index: 1; }
  .heart { margin-top: -6px; padding-left: 4px; font-weight: bold; color: #6d5d94; }
  .heart.known { color: #ff8fc7; }
  .column { display: grid; grid-template-rows: repeat(3, 21px); gap: 2px; padding: 3px 1px 2px; }
  .column.shown { background: #ffffff2e; border-radius: 0 0 5px 5px; }
  .field { display: flex; align-items: center; justify-content: space-evenly; gap: 3px; min-width: 0; padding: 0 3px; border: 1px solid #4a3d70; border-radius: 4px; background: #271c44; font-size: 13px; font-style: normal; white-space: nowrap; overflow: hidden; }
  i.field { border-color: #2c2245; background: #1a1230; color: #6d5d94; }
  .last { grid-row: 3; }
  .field img { height: 16px; max-width: 24px; object-fit: contain; filter: drop-shadow(0 0 1px #fff); }
  .field span { display: flex; align-items: center; gap: 3px; }
  .field small { color: var(--dim); font-size: 12px; font-variant-numeric: tabular-nums; }
  .field.on small { color: var(--gold); }
  .field.up small { color: var(--life); }
  .gone { grid-row: 1 / 4; padding: 0; border: 0; border-radius: 3px; background: color-mix(in srgb, var(--c) 45%, #1a1230); color: var(--dim); font-size: 13px; font-weight: bold; }
  .lead { position: absolute; left: 0; bottom: 4px; text-align: center; font-size: 12px; font-weight: bold; pointer-events: none; text-shadow: 0 1px 2px #000, 0 0 3px #000; }
  .gone.ready { color: var(--life); box-shadow: 0 0 0 1px var(--life); }
  /* Your word against the plan. */
  .fixed { box-shadow: inset 0 0 0 2px var(--gold); }
  .on { background: #6b5012; border-color: var(--gold); }
  .up { border-color: var(--life); }
  .hard img { opacity: 0.45; }
  .wall { box-shadow: inset 0 -4px 0 var(--hot); }
  .now { position: absolute; top: -3px; bottom: 0; width: 3px; background: #fff; box-shadow: 0 0 6px #fff; pointer-events: none; }
  .flag { position: absolute; top: -16px; height: 26px; border-left: 3px solid var(--gold); font-size: 12px; line-height: 14px; transition: left 0.35s; pointer-events: none; }
  .flag span { position: absolute; left: 0; top: 0; background: var(--gold); color: #2a1c08; padding: 0 5px; border-radius: 0 4px 4px 0; white-space: nowrap; }
  .flag.left span { left: auto; right: 0; border-radius: 4px 0 0 4px; }
  .flag.peek { border-color: var(--life); }
  .flag.peek span { background: var(--life); }
  .head { display: flex; align-items: center; gap: 6px; height: 22px; border-left: 4px solid var(--c); padding-left: 6px; }
  .head small { color: var(--dim); }
  .leaf { padding: 0 9px; height: 22px; }
  .back, .tip { margin-left: auto; }
  .back { padding: 0 8px; height: 22px; font-size: 13px; }
  .routes { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)) minmax(0, 0.8fr); gap: 5px; }
  .flash { animation: flash 0.5s ease-in-out 2; }
  @keyframes flash { 50% { box-shadow: 0 0 0 3px var(--life); } }
  .route { display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-auto-rows: 19px; align-content: start; align-items: center; gap: 0 6px; padding: 3px 7px 4px; text-align: left; font-size: 14px; border-width: 1px; border-radius: 6px; background: #271c44; }
  .route.on { background: #4d3a10; }
  .route.boss { border: 1px solid transparent; background: #1a1230; }
  .route span, .route b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .route em { font-style: normal; font-size: 12px; font-weight: bold; color: var(--dim); }
  .route.on em { color: var(--gold); }
  .route.up em { color: var(--life); }
  .route small { font-size: 14px; font-variant-numeric: tabular-nums; }
  .route strong { font-size: 12px; color: var(--gold); }
  .route img { height: 17px; max-width: 26px; object-fit: contain; vertical-align: -3px; filter: drop-shadow(0 0 1px #fff); }
  .dim { color: #a99bd0; font-style: normal; }
  span.stop, small.stop { color: #ff9d86; font-weight: bold; }
  .boss.stop { border-color: var(--hot); }
  .new { color: var(--dim); height: 83px; display: grid; place-items: center; }
</style>
