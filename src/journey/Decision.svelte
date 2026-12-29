<script lang="ts">
  // Always the same place under the picture: what has to be decided now, or what will stop the next journey.
  import { KIND_INFO, PLACES, RING, ROUTES, SPEECH, STATIONS, hero, item, type StationId } from './content'
  import { art } from './draw'
  import * as E from './engine'
  import { num, spare, span, steps } from './format'
  import Icon from './Icon.svelte'
  import Remember from './Remember.svelte'
  import { store } from './store.svelte'

  const g = $derived(store.g)
  const step = $derived(E.currentStep(g))
  const deciding = $derived(!g.scene && g.run.phase === 'choose')

  const next = $derived(store.next)
  const wall = $derived(store.wall)
  /** While you farm: does a push break new ground by now? */
  const further = $derived(g.runs > 0 && g.plan === 'farm' ? store.push.steps - Math.max(g.top, next.steps) : 0)
  const wallStep = $derived(wall ? E.roadOf(g)[wall.step] : null)
  const helper = $derived(wall ? E.stationFor(wall.kind) : null)
  function fetch(t: { place: number; way: number }) {
    store.pin(t.place, t.way)
    store.lookAt(t.place)
  }
  const seen = $derived(wall ? E.placeName(wall.step) : '')
  const stations = $derived(store.past.slice(0, 2))
  /** If nothing works against the wall itself: the station that saves the most time on the way there. */
  const detour = $derived.by((): StationId | null => {
    if (!wall || !helper || stations.length || E.isOpen(g, helper) || store.trade || store.fetch) return null
    const f = store.flat
    const gain = (s: StationId) => E.reach(E.look(f, { plan: 'push', levels: { ...f.levels, [s]: f.levels[s] + 1 } }))
    return RING.filter((s) => E.isOpen(f, s)).sort((a, b) => gain(b) - gain(a))[0] ?? null
  })

  const time = (h: number) => span(h / g.run.budget)
  const both = $derived(wall ? [wall.left / store.push.budget, wall.need / store.push.budget] : [0, 0])
  /** Close calls get one more digit, else both sides look the same. */
  const exact = (share: number) => (Math.round(both[0] * 100) === Math.round(both[1] * 100) ? `${(share * 100).toFixed(1)} h` : span(share))

  /** Crates for a station that is open, or opens with this very step. */
  const usable = (s: StationId) => E.isOpen(g, s) || STATIONS[s].opens <= g.run.i + 1
  const gives = (s: StationId | null, n: number) => (s ? (usable(s) ? `${num(n)} crates for the ${STATIONS[s].name}` : `${num(n)} crates nobody needs yet`) : 'nothing')
</script>

<section class="panel" class:call={deciding || g.scene}>
  {#if g.scene === 'intro'}
    <p class="say"><b>Barrel</b> {SPEECH[0]}</p>
    <!-- svelte-ignore a11y_autofocus -->
    <button class="go big" autofocus onclick={() => store.closeScene()}>Jump off the train</button>
  {:else if g.scene === 'meteor'}
    <p class="say">White light. The train. Again. <b>But everything you collected is still here.</b></p>
    <!-- svelte-ignore a11y_autofocus -->
    <button class="go big" autofocus onclick={() => store.closeScene()}>Jump again</button>
  {:else if g.scene === 'loss'}
    <p class="say">You know this scene. <b class="late" style:--at="5.4s">Get here {spare(g.goal)} before the Meteor, and it ends differently.</b></p>
    <button class="go big late" style:--at="5.8s" onclick={() => store.closeScene()}>Back to the train</button>
  {:else if g.scene === 'rescue'}
    <p class="say late" style:--at="3.2s"><b>Air is...</b> You came back! I still have to tell you something. Air is—</p>
    <p class="disc late" style:--at="5.4s">Please insert Disc 2.</p>
    <button class="go big late" style:--at="7s" onclick={() => store.closeScene()}>There is no Disc 2. Jump, the Meteor is 10 % faster now</button>
  {:else if g.scene === 'reunion'}
    <!-- Another game may be at its reunion, too: then the choice starts over. -->
    {#key `${g.tempo} ${g.seed} ${g.reunions}`}<Remember />{/key}
  {:else if deciding && step?.type === 'fork'}
    {@const leg = E.roadOf(g)[step.i + 1]}
    <h3>Pick a route through {E.placeName(step.i)}. <span class="hint">The Meteor falls in {time(g.run.h)}.</span></h3>
    <div class="cards">
      {#each step.ways as w, i (i)}
        {@const o = E.offer(g, i)}
        {@const find = leg.ways[i].find}
        <button class="way" disabled={!o.ok} onpointerenter={() => (store.ghost = o.ok ? o.cost : 0)} onpointerleave={() => (store.ghost = 0)} onclick={() => store.choose(i)} title="{ROUTES[w.route].about}. {gives(w.gives, w.amount)}">
          <b class="name"><Icon name={w.route} size={15} /> {ROUTES[w.route].name}</b>
          <span class="cost">{time(o.cost)}</span>
          {#each [w, leg.ways[i]] as l, j (j)}
            {#if l.m}<span class="leg"><Icon name={l.kind} size={15} /> {l.name}</span><small class="part">{time(o.legs[j])}</small>
            {:else}<span class="leg dim">straight to the boss</span><span></span>{/if}
          {/each}
          <span class="gives">
            {#if find}<img src={art(item(find).art)} alt="" /> <b>{item(find).name}</b> <small><Icon name={item(find).kind} size={14} title={KIND_INFO[item(find).kind].name} /> ÷{item(find).cut} {item(find).stays ? 'for good' : 'this journey'}</small>
            {:else if !w.gives}<small>brings nothing</small>
            {:else if usable(w.gives)}+{num(w.amount)} <Icon name="crate" color={STATIONS[w.gives].color} /> <small>{STATIONS[w.gives].name}</small>
            {:else}+{num(w.amount)} <Icon name="crate" color="#8d7fb0" /> <small>for later</small>{/if}
          </span>
          <!-- A button on every card that can be taken: a frame alone looks like something already chosen. -->
          <span class="end">
            <span class="bar" class:over={o.cost >= g.run.h}>
              <i style:width="{Math.min(o.cost / g.run.h, g.run.h / o.cost) * 100}%"></i>
              <small>{o.cost < g.run.h ? `leaves ${time(g.run.h - o.cost)}` : o.ok ? `stops at ${leg.ways[i].name}` : w.route === 'quest' ? 'too hard for now' : `not enough time for ${w.name}`}</small>
            </span>
            {#if o.ok}<span class="take wants">Go ▸</span>{/if}
          </span>
        </button>
      {/each}
    </div>
  {:else if deciding && step}
    {@const b = PLACES[step.place].boss}
    {@const o = E.offer(g, 0)}
    {@const tried = g.tried[step.i] ?? []}
    {@const loot = step.ways[0]}
    <h3>{b.name} <span class="hint">{b.hint}</span>{#if loot.gives}<span class="loot" title="{gives(loot.gives, loot.amount)}, on every journey">drops +{num(loot.amount)} <Icon name="crate" color={STATIONS[loot.gives].color} /> <small>{STATIONS[loot.gives].name}</small></span>{/if}</h3>
    <p class="rule">
      {#if tried.length}<b>{b.fails[tried[tried.length - 1]]}</b> That cost {time(o.cost * E.OUCH)}.{' '}{/if}
      Only one of these works.
      <span>Right: {time(o.cost)}, wrong: {time(o.cost * E.OUCH)} extra</span>
    </p>
    <div class="cards window">
      {#each b.attacks as a, i (i)}
        <button
          class="attack" class:wants={!tried.includes(i)} disabled={tried.includes(i)} onpointerenter={() => (store.ghost = o.cost)} onpointerleave={() => (store.ghost = 0)} onclick={() => store.attack(i)}
        >
          {a}
        </button>
      {/each}
    </div>
  {:else if g.runs === 0 && !wall}
    {#if step && g.run.phase === 'walk'}
      {@const w = step.ways[g.run.way]}
      <h3><Icon name={step.type === 'boss' ? 'boss' : w.kind} size={20} /> {w.name || 'Straight on'} <span class="hint">{time(g.run.cost)}</span></h3>
    {/if}
  {:else if wall && wallStep}
    <h3><Icon name={wallStep.type === 'boss' ? 'boss' : wall.kind} size={20} /> {g.runs ? `Next wall: ${KIND_INFO[wall.kind].name}` : `${KIND_INFO[wall.kind].name} take too long`} <span class="hint">{store.wallName}, {seen}</span></h3>
    <div class="have" title="Time a push will have left there, and time it takes">
      <i style:width="{Math.min(100, (wall.left / wall.need) * 100)}%"></i>
      <span>{exact(both[0])} left, {exact(both[1])} needed</span>
    </div>
    {#if g.runs}<div class="helps">
      <small>Helps:</small>
      {#if further > 0}<button class="ready" onclick={() => store.setPlan('push')} title="Stop farming: the next journey goes as far as it can"><Icon name="far" color="#fff" /> Push <b>{further} new {further === 1 ? 'step' : 'steps'}</b></button>{/if}
      {#each stations as [s, n] (s)}<button onclick={() => store.show(s)} title="{n} more levels of the {STATIONS[s].name} get you past it"><Icon name={s} /> {STATIONS[s].name} <b>{n} {n === 1 ? 'level' : 'levels'}</b></button>{/each}
      {#if store.trade}{@const t = store.trade}<button onclick={() => store.swap(t.into, t.out)} title="{hero(t.into).name} gets on the train, {hero(t.out).name} stays at home. What gets slower without {hero(t.out).name} is counted in."><img src={art(t.into)} alt="" />{hero(t.into).name} for {hero(t.out).name} <b>{steps(t.steps)}</b></button>{/if}
      {#if store.fetch}{@const q = store.fetch}<button onclick={() => fetch(q)} title="{item(q.id).name}: {KIND_INFO[item(q.id).kind].name} ÷{item(q.id).cut} for good. The next journey does the side quest."><img src={art(item(q.id).art)} alt="" />Side quest in {PLACES[q.place].name} <b>{q.steps > 0 ? steps(q.steps) : `saves ${span(q.saves)}`}</b> <small>for good</small></button>{/if}
      {#if detour}<button onclick={() => store.show(detour)}><Icon name={detour} /> {STATIONS[detour].name}</button><small>saves time on the way there</small>{/if}
    </div>{/if}
  {:else}
    <h3><Icon name="far" size={20} /> A push reaches her {spare(store.push.left / store.push.budget)} before the Meteor. {#if g.lost}<span class="hint">{spare(g.goal)} saves her.</span>{/if}</h3>
  {/if}
</section>

<style>
  section { min-height: 132px; padding: 9px 12px; display: grid; gap: 7px; align-content: center; border-radius: 0; border-top: 0; }
  .call { border-color: var(--life); background: #2f2553; }
  h3 { font-size: 17px; }
  .hint { font-weight: normal; color: var(--gold); }
  .loot { float: right; font-weight: normal; }
  .say { font-size: 17px; }
  .say b { color: var(--gold); }
  .disc { font-size: 24px; font-weight: bold; text-align: center; }
  /* The picture first, then the words about it. */
  .late { animation: show 0.5s var(--at) both; }
  @keyframes show { from { opacity: 0; visibility: hidden; } }
  .big { font-size: 18px; padding: 9px 20px; justify-self: center; }
  .cards { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 9px; }
  .way { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 1px 8px; text-align: left; padding: 6px 11px 8px; }
  .way .name { font-size: 16px; }
  .cost { font-size: 20px; font-weight: bold; line-height: 1.1; }
  .leg { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .part { justify-self: end; font-variant-numeric: tabular-nums; }
  .gives { grid-column: 1 / -1; min-height: 25px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .gives img { height: 20px; max-width: 30px; object-fit: contain; vertical-align: middle; filter: drop-shadow(0 0 1px #fff); }
  .end { grid-column: 1 / -1; display: flex; align-items: center; gap: 8px; min-height: 27px; margin-top: 3px; }
  .take { padding: 2px 12px; border: 2px solid var(--life); border-radius: 7px; background: var(--life); color: #10251a; font-weight: bold; white-space: nowrap; }
  .way:hover .take { background: #b4f8cb; }
  .bar { position: relative; flex: 1; min-width: 0; height: 19px; border-radius: 5px; background: #120d1a; overflow: hidden; }
  .bar small { position: absolute; inset: 0; display: grid; place-items: center; font-weight: bold; white-space: nowrap; text-shadow: 0 1px 2px #000, 0 0 3px #000, 0 0 3px #000; }
  .bar i { display: block; height: 100%; background: #b3852a; }
  .bar.over i { background: #b8412d; }
  .window { background: var(--window); border: 2px solid #f4f4ff; border-radius: 8px; padding: 7px; }
  .attack { background: #ffffff12; border-color: #ffffff30; text-align: left; font-size: 16px; font-weight: bold; }
  .attack:disabled { text-decoration: line-through; }
  .rule { line-height: 1.2; }
  .rule b { color: var(--hot); }
  .rule span { float: right; color: var(--dim); }
  .have { position: relative; height: 24px; background: #120d1a; border-radius: 6px; overflow: hidden; }
  .have i { display: block; height: 100%; background: linear-gradient(#a5f7c4, #4cc885); }
  .have span { position: absolute; inset: 0; display: grid; place-items: center; font-weight: bold; text-shadow: 0 1px 3px #000, 0 0 3px #000, 0 0 3px #000; font-variant-numeric: tabular-nums; }
  .helps { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; min-height: 34px; }
  .helps button { display: inline-flex; align-items: center; gap: 5px; min-height: 34px; padding: 3px 10px; }
  .helps img { height: 24px; }
  .helps b { color: var(--life); }
  .ready { border-color: var(--life); }
</style>
