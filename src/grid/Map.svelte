<script lang="ts">
  // The chapter from above. Only what somebody has seen is drawn, and the way there stays known after the Meteor.
  import { art } from '../journey/draw'
  import Icon from '../journey/Icon.svelte'
  import TypeIcon from './TypeIcon.svelte'
  import City, { H, W, near } from './City.svelte'
  import Land from './Land.svelte'
  import Pic from './Pic.svelte'
  import Shore from './Shore.svelte'
  import { ITEMS, SKILLS, TYPES, isStart, node, typeOf, type NodeId } from './content'
  import * as E from './engine'
  import { anyOf, h, store } from './store.svelte'

  const g = $derived(store.g)
  const known = $derived(g.seen.map(node))
  const edges = $derived(known.filter((n) => isStart(n.id) || g.done[n.id]).flatMap((n) => E.exits(g, n.id).filter((t) => !(node(t).to.includes(n.id) && E.STOPS[t] < E.STOPS[n.id])).map((t) => ({ from: n, to: node(t), key: `${n.id}-${t}` }))))
  const walked = $derived(new Set([store.chapter.start, ...g.run.path, ...(g.run.to ? [g.run.to] : [])].map((id, i, all) => `${all[i - 1]}-${id}`)))
  const plan = $derived(store.plan)
  /** While somebody plans, every planned stop shows what it takes. */
  const plans = $derived(!!store.draft || store.tab === 'heart')
  /** What there is to know about a place at first sight. */
  function how(id: NodeId): string {
    const n = node(id)
    const step = plans ? store.forecast[plan.indexOf(id)] : undefined
    return [step && !step.lack ? h(step.hours) : '', E.isNamed(g, id) && n.cost ? `−${n.cost} Bills` : '', g.done[id] && n.broke ? 'all your Bills' : '', n.times ? `${g.done[id] ?? 0}/${n.times.length}` : ''].filter(Boolean).join(', ')
  }
  const planned = $derived(new Set([store.chapter.start, ...plan].map((id, i, all) => `${all[i - 1]}-${id}`)))
  const option = (id: NodeId) => store.options.find((o) => o.id === id)
  const cost = (o: E.Option) => (!o.ok ? h(o.least) : Math.ceil(o.least) < Math.ceil(o.hours) ? `${Math.ceil(o.least)}–${h(o.hours)}` : h(o.hours))

  interface Box { x: number; y: number; w: number; h: number }
  const meets = (a: Box, b: Box): boolean => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2
  /** Where the name of a place is written, seen from the middle of its circle. */
  const nameAt = (id: NodeId): Box => ({ x: 0, y: (node(id).puzzle ? 53 : 41) + (how(id) ? 2 : -5), w: node(id).name.length * 7.4 + 6, h: how(id) ? 29 : 15 })
  const boxes = $derived(known.flatMap((n) => [{ x: n.x, y: n.y, w: 54, h: 54 }, ...(E.isNamed(g, n.id) ? [nameAt(n.id)].map((b) => ({ ...b, x: n.x, y: n.y + b.y })) : [])]))
  /** The hours belong above a place. Where they would hide a name, they go beside it. */
  function priceAt(id: NodeId, text: string): Box {
    const n = node(id), w = text.length * 8.4 + 20, h = 21
    const spots = [{ x: 0, y: -37.5 }, ...[0, -26, 15].flatMap((y) => [{ x: 31 + w / 2, y }, { x: -31 - w / 2, y }])].map((q) => ({ ...q, w, h }))
    return spots.find((q) => !boxes.some((b) => (b.x !== n.x || b.y !== n.y) && meets(b, { ...q, x: n.x + q.x, y: n.y + q.y }))) ?? spots[0]
  }
  /** What it takes to get there, or that it takes nothing. */
  const priceOf = (id: NodeId): string => {
    const o = store.draft ? undefined : option(id)
    return !o || o.needs || o.closed || (plans && plan.includes(id)) || (store.tab === 'heart' && store.asks.includes(id)) ? '' : E.isBack(g, id) ? 'Back' : cost(o)
  }

  /** Where the group is right now. */
  const spot = $derived.by(() => {
    const a = node(g.run.at)
    if (!g.run.to) return a
    const b = node(g.run.to)
    const p = g.run.phase === 'walk' ? 1 - g.run.sec / g.run.total : 1
    return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p }
  })
  function click(id: NodeId) {
    if (store.draft) store.draw(id)
    else store.click(id)
  }
  const usable = (id: NodeId) => (store.tab === 'heart' && store.asks.includes(id)) || (store.draft ? store.canDraw(id) : !!option(id)?.ok && !store.coming)
  function about(id: NodeId): string {
    const n = node(id)
    const o = option(id)
    const name = E.isNamed(g, id) ? n.name : 'Nobody has been here'
    return `${name}\n${TYPES[typeOf(id)].name}${o ? (o.closed ? '. Not in this challenge' : o.needs ? `. You need ${anyOf(o.needs)}` : o.ok ? `, ${cost(o)}` : o.cost > g.run.bills ? `, ${o.cost} Bills: not enough` : `, ${h(o.least)}: not enough time`) : ''}`
  }

  /** Somebody is always at work up there. */
  const TOWER = [[902, 168], [1010, 190], [946, 256], [1062, 278], [920, 322], [990, 344], [1040, 410], [900, 454], [968, 520], [1062, 542]]
</script>

<svg class="map" viewBox="0 0 {W} {H}" role="group" aria-label="Map of {store.chapter.name}">
  <defs>
    <radialGradient id="clear"><stop offset="55%" stop-color="#000" /><stop offset="100%" stop-color="#000" stop-opacity="0" /></radialGradient>
    <mask id="fog"><rect width={W} height={H} fill="#fff" />{#each known as n (n.id)}<circle cx={n.x} cy={n.y} r={g.done[n.id] || isStart(n.id) ? 112 : 66} fill="url(#clear)" />{/each}</mask>
  </defs>
  {#if g.chapter === 1}<City />{:else if g.chapter === 2}<Land />{:else}<Shore />{/if}
  <g mask="url(#fog)" aria-hidden="true">
    <rect width={W} height={H} fill="#0d0819" opacity=".96" />
    <!-- The tower can be seen from everywhere, long before anybody gets there. So can the ship and the cannon. -->
    {#if g.chapter === 1}
    <path d="M850 640V134L884 108H1070V42h4v66h14V640z" fill="#222c52" opacity=".6" /><circle cx="1072" cy="40" r="4" fill="#ff5d4a" />
    {#each TOWER as [x, y] (`${x} ${y}`)}<rect {x} {y} width="6" height="6" fill="#ffd98a" opacity=".5" />{/each}
    {:else if g.chapter === 3}<path d="M744 268V258L806 130 846 96 900 22 944 74 986 44 1052 150 1100 210V268zM338 104Q392 78 392 96 438 20 484 96 538 104 538 104L516 156Q470 176 450 172L456 288H422L428 172Q400 174 360 156z" fill="#3a2c56" opacity=".6" />{#each [366, 394, 422, 450, 478, 506] as x (x)}<circle cx={x} cy="128" r="3" fill="#ffd98a" opacity=".6" />{/each}
    {:else}<path d="M20 420H74V352H150V310H176V352H194V420H304L270 624H64zM640 330L372 300v-22L640 292v-12h44v70h-44z" fill="#2c3a5c" opacity=".6" />{#each [92, 116, 140, 164] as x (x)}<rect {x} y="376" width="6" height="6" fill="#ffd98a" opacity=".5" />{/each}{/if}
  </g>

  {#each edges as e (e.key)}
    {@const locked = !!E.missing(g, e.to.id) || E.isClosed(g, e.to.id)}
    <line x1={e.from.x} y1={e.from.y} x2={e.to.x} y2={e.to.y} class="way" class:road={e.to.road} class:sea={isStart(e.from.id) && e.to.port} class:locked class:planned={planned.has(e.key)} class:walked={walked.has(e.key)} />
  {/each}

  {#each known as n (n.id)}
    {@const old = E.isNamed(g, n.id)}
    {@const over = E.isOver(g, n.id)}
    {@const step = plans ? plan.indexOf(n.id) : -1}
    {@const asked = store.tab === 'heart' && store.asks.includes(n.id)}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <g
      class="node" class:usable={usable(n.id)} class:here={g.run.at === n.id && !g.run.to} class:wants={usable(n.id) && !store.draft} class:over transform="translate({n.x} {n.y})" role="button" tabindex={usable(n.id) ? 0 : -1} aria-label={about(n.id)} aria-disabled={!usable(n.id)}
      onclick={() => click(n.id)} onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && click(n.id)} onpointerenter={() => (store.hover = n.id)} onpointerleave={() => (store.hover = null)}
    >
      <title>{about(n.id)}</title>
      <circle r="26" style:stroke={TYPES[typeOf(n.id)].color} />
      {#if old}<Pic name={n.art} x={-17} y={-17} size={34} />{:else}<text class="what" y="8">?</text>{/if}
      {#if n.skill && !n.once && g.reunions}<g transform="translate(13 9)"><circle r="10.500" cx="6" cy="6" class="badge" /><svg x="-1" y="-1" width="14" height="14"><Icon name={n.skill} size={14} title={SKILLS[n.skill]} /></svg></g>{/if}
      {#if typeOf(n.id) !== 'way'}<g transform="translate(13 9)"><circle r="10.500" cx="6" cy="6" class="badge" /><svg x="-2" y="-2" width="16" height="16"><TypeIcon type={typeOf(n.id)} size={16} /></svg></g>{/if}
      <!-- Top left what a place asks for, top right what it brings. -->
      {#if n.needs}
        {@const needs = E.asks(g, n.id)!}
        {@const have = needs.find((q) => E.has(g, q))}
        <g transform="translate(-25 -21)"><title>{have ? 'You have' : 'You need'} {anyOf(have ? [have] : needs)}</title><circle r="12" cx="6" cy="6" class="badge" class:have={!!have} /><g opacity={have ? 1 : 0.55}><Pic name={have ?? needs[0]} x={-3} y={-3} size={18} /></g></g>
      {/if}
      {#if old && n.gives && typeOf(n.id) === 'way' && n.gives !== n.art}<g transform="translate(13 -21)"><title>Brings {ITEMS[n.gives].name.toLowerCase()}</title><circle r="12" cx="6" cy="6" class="badge gives" /><Pic name={n.gives} x={-3} y={-3} size={18} /></g>{/if}
      {#if E.isLearned(g, n.id)}<g transform="translate(-25 9)"><circle r="10.500" cx="6" cy="6" class="badge heart" /><svg x="-2" y="-2" width="16" height="16"><Icon name="auto" size={16} color={g.again.includes(n.id) ? '#6d5d94' : '#86f0ac'} /></svg></g>{/if}
      {#if n.puzzle && old}<text class="stars" y="39">{#each [1, 2, 3] as i (i)}{@const got = i <= (g.stars[n.id] ?? 0)}{@const could = !got && i <= E.possible(g, n.id)}<tspan fill={got || could ? '#ffd15c' : '#5c4d86'}>{could ? '☆' : '★'}</tspan>{/each}</text>{/if}
      <!-- Names and hours are written on top of everything, further below. Here is only where to click them. -->
      {#if old}{@const b = nameAt(n.id)}<rect class="hit" x={-b.w / 2} y={b.y - b.h / 2} width={b.w} height={b.h} />{/if}
      {#if priceOf(n.id)}{@const b = priceAt(n.id, priceOf(n.id))}<rect class="hit" x={b.x - b.w / 2} y={b.y - b.h / 2} width={b.w} height={b.h} />{/if}
      {#if step >= 0}<g transform="translate(0 -38)"><circle r="12" fill="#86f0ac" /><text class="step" y="5">{step + 1}</text></g>
      {:else if asked}<g transform="translate(0 -38)"><circle r="14" fill="#ffd15c" /><text class="step" y="5">{plan.length + 1}?</text></g>
      {/if}
    </g>
  {/each}

  <g class="group" transform="translate({spot.x} {spot.y - (g.run.to ? 30 : 24)}) scale({near(spot.y)})" aria-hidden="true">
    {#each g.crew as id, i (id)}<image href={art(id)} x={(i - g.crew.length / 2) * 20 - 5} y={-30 - (g.run.phase === 'walk' ? Math.abs(Math.sin(g.run.sec * 11 + i)) * 5 : 0)} width="30" height="32" preserveAspectRatio="xMidYMax meet" />{/each}
  </g>
  <g class="labels" aria-hidden="true">
    {#each known as n (n.id)}
      {@const price = priceOf(n.id)}
      <g transform="translate({n.x} {n.y})">
        <g class:over={E.isOver(g, n.id)}>
          {#if E.isNamed(g, n.id)}<text class="name" y={n.puzzle ? 53 : 41}>{n.name}{E.isOver(g, n.id) && !g.trial ? ' ✓' : ''}</text>{/if}
          {#if how(n.id)}<text class="name how" class:pay={!!n.cost || n.broke} y={(n.puzzle ? 53 : 41) + 14}>{how(n.id)}</text>{/if}
        </g>
        {#if price}{@const b = priceAt(n.id, price)}<rect x={b.x - b.w / 2} y={b.y - b.h / 2} width={b.w} height={b.h} rx="6" class="cost" class:no={!option(n.id)?.ok} /><text class="hours" x={b.x} y={b.y + 5.5}>{price}</text>{/if}
      </g>
    {/each}
  </g>
  {#each store.bubbles as b (b.id)}<text class="bubble" x={b.x} y={b.y - 52} fill={b.color}>{b.text}</text>{/each}
</svg>

<style>
  .map { position: absolute; inset: 0; width: 100%; height: 100%; user-select: none; }
  text { text-anchor: middle; font-weight: bold; fill: var(--ink); }
  .way { stroke: #8d7bb8; stroke-width: 5; stroke-linecap: round; opacity: 0.75; }
  .road { stroke: #d9b36a; stroke-width: 7; }
  /* Not on foot: the ship lands there. */
  .sea { stroke: #7fd8ff; stroke-dasharray: 14 9; }
  .planned { stroke: var(--life); opacity: 0.8; }
  .walked { stroke: var(--gold); opacity: 1; }
  .locked { stroke-dasharray: 3 11; }
  .node { outline: none; }
  .node > circle { fill: #241a40; stroke-width: 3; }
  .here > circle { fill: #4b3a22; }
  .over { opacity: 0.55; }
  .usable { cursor: pointer; }
  .usable:hover > circle, .usable:focus-visible > circle { fill: #3a5c4a; stroke-width: 5; }
  .wants { animation: none; }
  .wants > circle { animation: glow 1.3s infinite; }
  @keyframes glow { 50% { stroke-width: 8; } }
  .what { font-size: 24px; fill: var(--dim); }
  .badge { fill: #171029; stroke: #56438a; }
  .gives { stroke: #ffd15c; }
  .have { fill: #1f4a35; stroke: #86f0ac; stroke-width: 2; }
  .stars { font-size: 14px; }
  .name { font-size: 14px; paint-order: stroke; stroke: #0d0819; stroke-width: 4; }
  .how { fill: var(--life); font-size: 13px; }
  .pay { fill: #ffb27a; }
  .cost { fill: #2f6b4a; stroke: #86f0ac; }
  .cost.no { fill: #57261f; stroke: #ff6f55; }
  .hours { font-size: 15px; }
  .step { font-size: 15px; fill: #10251a; }
  image { image-rendering: pixelated; }
  .group, .labels { pointer-events: none; }
  .hit { fill: transparent; }
  .bubble { font-size: 19px; paint-order: stroke; stroke: #0d0819; stroke-width: 5; animation: rise 1.7s forwards; pointer-events: none; }
  @keyframes rise { from { transform: translateY(12px); opacity: 0; } 15% { opacity: 1; } 75% { opacity: 1; } to { transform: translateY(-26px); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .wants > circle { animation: none; stroke-width: 6; } }
</style>
