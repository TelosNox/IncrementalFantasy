<script lang="ts">
  // What is going on, and where the group could go from here.
  import Painting from '../journey/Painting.svelte'
  import Ball from './Ball.svelte'
  import Guide from './Guide.svelte'
  import Pic from './Pic.svelte'
  import Stars from './Stars.svelte'
  import TypeIcon from './TypeIcon.svelte'
  import Icon from '../journey/Icon.svelte'
  import { BIRDS, ITEMS, SKILLS, TYPES, aboutOf, isStart, node, typeOf, type NodeId } from './content'
  import * as E from './engine'
  import { MARBLES } from './puzzles'
  import { wayScene } from './scenes'
  import { anyOf, bills, h, lacks, store } from './store.svelte'

  const g = $derived(store.g)
  const at = $derived(node(g.run.to ?? g.run.at))
  const busy = $derived(!!g.run.to || g.run.phase === 'show')
  const r = $derived(g.run.result)
  const reach = $derived(E.inReach(g))
  /** Stops until this run leaves one more memory. */
  const more = $derived(E.TUNE.stops - (g.run.path.length % E.TUNE.stops))
  const helps = $derived(E.cartHelps(g))
  const stuck = $derived(E.stuck(g))
  /** Off the plan, but there is a way back to it. */
  const rejoins = $derived(g.run.phase === 'choose' ? E.rejoins(g) : null)
  const scouts = $derived(g.run.phase === 'choose' ? E.scouting(g) : [])
</script>

{#snippet scouted(all: E.Scouted[], from: NodeId)}
  {#if all.length}
    {@const s = all.reduce((a, b) => (b.took < a.took ? b : a))}
    <p class="scout">{all.length > 1 ? `${all.length} new ways` : 'New way'} behind {node(from).name}: {#if s.took > s.left}{all.length > 1 ? 'the shortest' : 'it'} takes {h(s.took)}, only {h(s.left)} were left.{' '}{/if}<b>Scouted: {all.length > 1 ? 'up to ' : ''}{h(Math.max(...all.map((q) => q.less)))} less from now on.</b></p>
  {/if}
{/snippet}

{#snippet short(all: E.Lack[], scouted: E.Scouted[])}
  {#if all.length && !scouted.some((s) => s.id === all[0].id)}<p class="scout">{all.length > 1 ? 'Closest: ' : ''}{g.done[all[0].id] ? node(all[0].id).name : 'Somewhere new'}, <b class="no">{lacks(all[0])}</b>.</p>{/if}
{/snippet}

<div class="strip" class:many={g.run.phase === 'choose' && store.options.length > 2}><Painting view={{ left: 0, top: 0, width: 448, height: 256 }} paint={(t) => wayScene(t, $state.snapshot(g.run), g.crew)} /></div>
<div class="where">
  <h2>{g.done[at.id] || busy || isStart(at.id) ? at.name : 'Somewhere new'}</h2>
  {#if at.line && busy}<p class="dim">{at.line}</p>{/if}
  {#if r && g.run.phase !== 'choose' && g.run.phase !== 'fall' && g.run.phase !== 'walk'}
    <p class="result">{#if at.puzzle}<Stars n={r.stars} size={24} />{/if}<span>{r.hours < 1 ? '' : '−'}{h(r.hours)}</span>{#if r.bills}<b class:no={r.bills < 0}>{r.bills < 0 ? '−' : '+'}{bills(Math.abs(r.bills))} Bills</b>{/if}{#each r.news as n (n)}<em>{n}</em>{/each}</p>
  {:else if E.atStart(g) && !g.run.to && g.last}
    <p class="dim">Last run: {g.last.path.length} {g.last.path.length === 1 ? 'stop' : 'stops'}, {g.last.got} Bills earned{g.last.kept ? `, ${g.last.kept} ${g.last.kept === 1 ? 'memory' : 'memories'}` : ''}{g.last.news ? `, ${g.last.news} new` : ''}.{#if g.last.out !== undefined}<br /><b class="reach">Out of {store.chapter.place} in {h(g.last.out)}.</b>{/if}{#if reach && !g.trial}<br /><b class="reach">☆</b> {reach === 1 ? 'One more star is' : `${reach} more stars are`} possible with this group now.{/if}</p>
    {@render short(g.last.short ?? [], g.last.scouted ?? [])}
    {@render scouted(g.last.scouted ?? [], g.last.path.at(-1)!)}
  {:else if g.run.phase === 'fall'}
    {@render short(g.run.short, g.run.scouted)}
    {@render scouted(g.run.scouted, g.run.at)}
  {/if}
</div>
{#if r?.marble}
  <div class="marble"><Ball id={r.marble} size={42} /><span><b>New marble: {MARBLES[r.marble].name}</b><small>{MARBLES[r.marble].about}. It is yours for good, for every forge.</small></span></div>
{/if}
{#if g.run.phase === 'choose'}
  {#if store.tip}<div class="tip"><Guide text={store.tip.text} /></div>
  {:else if g.train && g.plan.length && E.atStart(g) && !g.run.auto}
    <p class="fresh"><b>This run waits for your click.</b> After the next Meteor the group sets off by itself.</p>
  {:else if store.surprise}
    <p class="fresh"><b>Something new is within reach.</b> The group waits for you.</p>
  {:else if stuck && store.options.length}
    <p class="lack"><b>Nothing is within reach any more.</b> Here is what was missing.</p>
  {:else if store.lack}
    <p class="lack"><b>{node(store.lack.id).name}: {lacks(store.lack)}.</b> Your plan goes there, so this time it is up to you. The plan stays as it is.</p>
  {:else if rejoins}
    <p class="off">You are off your plan. From <b>{node(rejoins).name}</b> on the group walks by itself again.</p>
  {/if}
  <div class="options">
    {#each store.options as o (o.id)}
      {@const n = node(o.id)}
      {@const old = E.isNamed(g, o.id)}
      {@const heart = !!n.puzzle && E.runsItself(g, o.id)}
      {@const slow = !!n.puzzle && E.tooSlow(g, o.id)}
      {@const poor = o.cost > g.run.bills}
      {@const extra = E.strange(g, o.id)}
      {@const have = E.asks(g, o.id)?.find((q) => E.has(g, q))}
      {@const way = E.detour(g, o.id)}
      <button class="g-ways" class:hover={store.hover === o.id} class:next={store.coming?.id === o.id} disabled={!o.ok} onclick={() => store.go(o.id)} onpointerenter={() => (store.hover = o.id)} onpointerleave={() => (store.hover = null)}>
        {#if old}<Pic name={n.art} size={38} />{:else}<span class="new">?</span>{/if}
        <span class="what">
          <b>{E.isBack(g, o.id) ? `Back to ${n.name}` : old ? n.name : typeOf(o.id) === 'quest' ? 'A side quest' : 'Nobody has been here'}</b>
          {#if E.isBack(g, o.id)}<small>Takes no time. You are done there for this run</small>{:else if !o.needs}<small>{#if n.skill && g.reunions}<Icon name={n.skill} size={14} title={SKILLS[n.skill]} />{:else}<TypeIcon type={typeOf(o.id)} size={14} />{/if}
            {n.skill && g.reunions && typeOf(o.id) === 'way' ? SKILLS[n.skill] : TYPES[typeOf(o.id)].name}{#if heart}, runs itself{/if}</small>{/if}
          {#if slow}<small class="first">What you know takes too long now. Find something better</small>{/if}
          {#if have === 'planks'}<small class={n.spares ? undefined : 'uses'}>{n.spares ? 'You keep your planks' : 'Uses up your planks'}</small>{/if}
          {#if way.length > 1}<small>All {way.length} stops this way: {h(way.reduce((n, q) => n + E.hoursOf(g, q), 0))}, +{way.reduce((n, q) => n + E.billsOf(q), 0)} Bills</small>{/if}
          {#each way.flatMap((q) => (E.isNamed(g, q) && node(q).gives ? [node(q).gives!] : [])) as item (item)}<small class="gives"><Pic name={item} size={16} /> <b>{ITEMS[item].name}</b>: {aboutOf(g.chapter, item)}</small>{/each}
          {#if n.road}{@const by = g.run.items.find((q) => BIRDS.includes(q)) === 'banana' || E.has(g, 'boots') || E.has(g, 'buggy')}<small class="road">A road{by ? `: ${Math.round((1 - E.onRoad(g)) * 100)} % less with ${E.has(g, 'banana') ? 'Banana' : E.has(g, 'buggy') ? 'the buggy' : 'your boots'}${E.has(g, 'banana') && E.has(g, 'boots') ? ' and your boots' : ''}` : ''}</small>{/if}
          {#if n.broke}<small class="first">Costs you everything in your purse</small>{/if}
          {#if o.id === 'cart' && h(helps.now) !== h(helps.then)}<small class="gives">On your last way: {h(helps.now)} → {h(helps.then)}</small>{/if}
          {#if n.times && old}<small class="gives">{E.BED} more hours for every run, for good. {g.done[o.id]}/{n.times.length} so far</small>{/if}
          {#if extra && (g.runs || g.chapter > 1)}<small class="first">The first time: +{h(extra)}</small>{/if}
        </span>
        <span class="price">
          {#if o.closed}<small class="no">not in this challenge</small>
          {:else if o.needs}<small class="no">needs {anyOf(o.needs)}</small>
          {:else if poor}<b>{h(o.hours)}</b><small class="no">{bills(Math.ceil(o.cost - g.run.bills))} Bills short</small>
          {:else if !o.ok}<b class="no">{h(o.least)}</b><small class="no">{h(o.least - g.run.h)} short</small>
          {:else}<b class:no={slow}>{h(o.hours)}</b>{#if n.puzzle && !heart && Math.ceil(o.least) < Math.ceil(o.hours)}<small>{h(o.least)} at best</small>{/if}{/if}
        </span>
        <span class="gain">{#if n.puzzle && old && !E.isBack(g, o.id)}<Stars n={g.stars[o.id] ?? 0} of={E.possible(g, o.id)} />{/if}{#if o.cost}<b class="no">−{bills(o.cost)} Bills</b>{#if !poor && !n.broke}<small class="left">leaves you {bills(g.run.bills - o.cost)}</small>{/if}{:else if old && o.bills}<small>+{o.bills} Bills</small>{/if}</span>
      </button>
    {/each}
  </div>
  <!-- On the very first run nobody should end it by accident. -->
  {#if !E.atStart(g) && !store.coming && (g.runs || g.chapter > 1 || stuck)}<button class="wait g-wait" class:ends={stuck} onclick={() => store.giveUp()}>Wait for the Meteor{#if g.reunions && !g.trial}<b class="kept">leaves {E.leaves(g)} {E.leaves(g) === 1 ? 'memory' : 'memories'}, one more in {more} {more === 1 ? 'stop' : 'stops'}</b>{/if}{#if scouts.length}<b>and scout the new way: {scouts.length > 1 ? 'up to ' : ''}{h(Math.max(...scouts.map((s) => s.less)))} less next time</b>{/if}</button>{/if}
{/if}

<style>
  /* Only as much sky as there is room for. */
  .strip { flex: 0 1 35.7cqw; min-height: 76px; }
  .strip :global(canvas) { height: 100%; object-fit: cover; object-position: 50% 90%; }
  .tip { margin: 0 10px; }
  /* The sky gives way first. */
  .where { flex: 0 0.001 auto; padding: 0 10px; min-height: 74px; }
  h2 { font-size: 20px; line-height: 1.25; }
  .result { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; font-size: 17px; }
  .result b { color: var(--gold); }
  .result em { font-style: normal; color: var(--life); }
  .marble { display: flex; align-items: center; gap: 12px; margin: 0 10px; padding: 8px 12px; background: #17352a; border: 2px solid var(--life); border-radius: 8px; }
  .marble span { display: grid; line-height: 1.25; }
  .marble b { font-size: 17px; }
  .off { margin: 0 10px; color: var(--dim); }
  .off b { color: var(--life); }
  .lack { margin: 0 10px; padding: 7px 11px; background: #3b2230; border: 2px solid #ff8a73; border-radius: 8px; line-height: 1.3; }
  .fresh { margin: 0 10px; padding: 7px 11px; background: #17352a; border: 2px solid var(--life); border-radius: 8px; line-height: 1.3; }
  .options { display: grid; gap: 6px; padding: 0 10px; }
  .options button { display: grid; grid-template-columns: 40px 1fr auto 92px; align-items: center; gap: 9px; min-height: 58px; padding: 4px 10px; text-align: left; }
  .options .hover:not(:disabled), .options .next { border-color: var(--life); }
  .new { display: grid; place-items: center; height: 38px; font-size: 24px; font-weight: bold; color: var(--dim); border: 2px dashed var(--line); border-radius: 8px; }
  .what, .price, .gain { display: grid; line-height: 1.2; }
  .price, .gain { justify-items: end; }
  .price b { font-size: 19px; }
  .no, .result .no, .gain .no, small.no { color: #ff8a73; }
  .reach { color: var(--gold); }
  .scout { line-height: 1.3; }
  .scout .no { color: #ff8a73; }
  .wait.ends { font-size: 16px; font-weight: bold; color: inherit; border-color: var(--life); }
  .wait.ends b { font-size: 13px; }
  .scout b:not(.no), .wait b { color: var(--life); }
  .road { color: #e9c987; }
  small.first { color: #ffb27a; }
  .gain b { font-size: 16px; }
  .gain .left { color: var(--dim); }
  .gives b { color: var(--gold); }
  .uses { color: #ffb27a; }
  small { font-size: 13px; color: var(--dim); }
  .gain small { color: var(--gold); }
  .wait b { display: block; }
  .wait .kept { color: var(--gold); }
  /* Many ways to choose from: they come first. */
  .many ~ .where { min-height: 34px; }
  .many ~ .options { gap: 5px; }
  .many ~ .options button { min-height: 50px; padding: 2px 10px; }
  .wait { margin: 4px 10px 10px; align-self: start; font-size: 13px; color: var(--dim); }
</style>
